use laravel::db;
use laravel::str::Uuid;
use serde::Deserialize;
use serde_json::{Value, json};
use std::collections::HashMap;

const MOCK_DATA: &str = include_str!("../seed_data/mock.json");

#[derive(Deserialize)]
struct MockData {
    books: Vec<Book>,
    categories: Vec<Category>,
    settings: Value,
    reviews: Vec<Review>,
    banners: Vec<Banner>,
}

#[derive(Deserialize)]
struct Book {
    slug: String,
    title_en: String,
    title_km: String,
    description_en: String,
    description_km: String,
    isbn: String,
    #[serde(rename = "coverUrl")]
    cover_url: Option<String>,
    price_usd: f64,
    compare_at_price_usd: Option<f64>,
    rating: f64,
    #[serde(rename = "reviewCount")]
    review_count: i32,
    category: String,
    #[serde(rename = "isBestseller")]
    is_bestseller: bool,
    #[serde(rename = "isStaffPick")]
    is_staff_pick: bool,
    stock: i32,
    #[serde(rename = "publishDate")]
    publish_date: String,
    pages: i32,
    format: String,
    #[serde(default)]
    authors: Vec<Author>,
    publisher_en: String,
    publisher_km: String,
    language: String,
}

#[derive(Clone, Deserialize)]
struct Author {
    name_en: String,
    name_km: String,
    slug: String,
}

#[derive(Deserialize)]
struct Category {
    slug: String,
    name_en: String,
    name_km: String,
    icon: String,
    tint: String,
    parent_slug: Option<String>,
    sort_order: i32,
    #[serde(rename = "bookCategory")]
    book_category: String,
}

#[derive(Deserialize)]
struct Review {
    book_slug: String,
    rating: i32,
    title: String,
    body: String,
    status: String,
    verified: bool,
    created_at: String,
}

#[derive(Deserialize)]
struct Banner {
    slug: String,
    title: Value,
    position: String,
    link: String,
    starts_at: String,
    ends_at: String,
    active: bool,
    color: String,
}

pub async fn seed(customer_id: Uuid) -> laravel::Result<()> {
    let data: MockData = serde_json::from_str(MOCK_DATA)?;
    let category_ids = seed_categories(&data.categories).await?;
    let mut publisher_ids = HashMap::new();
    let mut author_ids = HashMap::new();
    let mut book_ids = HashMap::new();

    for book in &data.books {
        let publisher_slug = slugify(&book.publisher_en);
        let publisher_id = match publisher_ids.get(&publisher_slug) {
            Some(id) => *id,
            None => {
                let id = upsert_publisher(&publisher_slug, &book.publisher_en, &book.publisher_km).await?;
                publisher_ids.insert(publisher_slug, id);
                id
            }
        };

        let primary_category = data
            .categories
            .iter()
            .find(|category| category.parent_slug.is_none() && category.book_category == book.category)
            .ok_or_else(|| {
                laravel::Error::msg(format!("No parent category matches book category `{}`.", book.category))
            })?;
        let category_id = category_ids[&primary_category.slug];
        let mut book_author_ids = Vec::new();

        for author in &book.authors {
            let author_id = match author_ids.get(&author.slug) {
                Some(id) => *id,
                None => {
                    let id = upsert_author(author).await?;
                    author_ids.insert(author.slug.clone(), id);
                    id
                }
            };
            book_author_ids.push(author_id);
        }

        let book_id = upsert_book(book, publisher_id, category_id).await?;
        book_ids.insert(book.slug.clone(), book_id);
        for (sort_order, author_id) in book_author_ids.into_iter().enumerate() {
            let sort_order = i32::try_from(sort_order)?;
            db::query!(
                "INSERT INTO book_authors (book_id, author_id, sort_order)
                 VALUES ({book_id}, {author_id}, {sort_order})
                 ON CONFLICT (book_id, author_id)
                 DO UPDATE SET sort_order = EXCLUDED.sort_order"
            )
            .statement()
            .await?;
        }
        db::query!(
            "INSERT INTO book_categories (book_id, category_id, sort_order)
             VALUES ({book_id}, {category_id}, 0)
             ON CONFLICT (book_id, category_id) DO NOTHING"
        )
        .statement()
        .await?;

        if let Some(cover_url) = &book.cover_url {
            upsert_book_image(book_id, cover_url, 0).await?;
        }
    }

    seed_settings(&data.settings).await?;
    seed_reviews(&data.reviews, customer_id, &book_ids).await?;
    seed_banners(&data.banners).await?;

    Ok(())
}

async fn seed_categories(categories: &[Category]) -> laravel::Result<HashMap<String, Uuid>> {
    let mut ids: HashMap<String, Uuid> = HashMap::new();

    for category in categories {
        let id = laravel::str::uuid();
        let name = json!({ "en": category.name_en, "km": category.name_km });
        let slug = &category.slug;
        let icon = &category.icon;
        let color = &category.tint;
        let sort_order = category.sort_order;
        let row = db::query!(
            "INSERT INTO categories
                 (id, parent_id, name, slug, icon, color, sort_order, is_active, created_at, updated_at)
             VALUES
                 ({id}, NULL, {name}, {slug}, {icon}, {color}, {sort_order}, TRUE, NOW(), NOW())
             ON CONFLICT (slug) DO UPDATE
                 SET name = EXCLUDED.name, icon = EXCLUDED.icon, color = EXCLUDED.color,
                     sort_order = EXCLUDED.sort_order, is_active = TRUE, updated_at = NOW()
             RETURNING id"
        )
        .select_one()
        .await?
        .ok_or_else(|| laravel::Error::msg("A category seed could not be read back."))?;
        ids.insert(category.slug.clone(), row.try_get("id")?);
    }

    for category in categories {
        if let Some(parent_slug) = &category.parent_slug {
            let parent_id = ids
                .get(parent_slug)
                .ok_or_else(|| {
                    laravel::Error::msg(format!(
                        "Category `{}` references missing parent `{parent_slug}`.",
                        category.slug
                    ))
                })?
                .to_string();
            let slug = &category.slug;
            db::query!(
                "UPDATE categories SET parent_id = CAST({parent_id} AS uuid), updated_at = NOW() WHERE slug = {slug}"
            )
            .statement()
            .await?;
        }
    }

    Ok(ids)
}

async fn upsert_publisher(slug: &str, name_en: &str, name_km: &str) -> laravel::Result<Uuid> {
    let id = laravel::str::uuid();
    let name = json!({ "en": name_en, "km": name_km });
    let row = db::query!(
        "INSERT INTO publishers (id, name, slug, created_at, updated_at)
         VALUES ({id}, {name}, {slug}, NOW(), NOW())
         ON CONFLICT (slug) DO UPDATE
             SET name = EXCLUDED.name, updated_at = NOW()
         RETURNING id"
    )
    .select_one()
    .await?
    .ok_or_else(|| laravel::Error::msg("A publisher seed could not be read back."))?;

    row.try_get("id")
}

async fn upsert_author(author: &Author) -> laravel::Result<Uuid> {
    let id = laravel::str::uuid();
    let name = json!({ "en": author.name_en, "km": author.name_km });
    let slug = &author.slug;
    let row = db::query!(
        "INSERT INTO authors (id, name, slug, created_at, updated_at)
         VALUES ({id}, {name}, {slug}, NOW(), NOW())
         ON CONFLICT (slug) DO UPDATE
             SET name = EXCLUDED.name, updated_at = NOW()
         RETURNING id"
    )
    .select_one()
    .await?
    .ok_or_else(|| laravel::Error::msg("An author seed could not be read back."))?;

    row.try_get("id")
}

async fn upsert_book(book: &Book, publisher_id: Uuid, category_id: Uuid) -> laravel::Result<Uuid> {
    let id = laravel::str::uuid();
    let slug = &book.slug;
    let isbn = &book.isbn;
    let title = json!({ "en": book.title_en, "km": book.title_km });
    let description = json!({ "en": book.description_en, "km": book.description_km });
    let price_minor = money_minor(book.price_usd);
    let compare_at_price_minor = book.compare_at_price_usd.map(money_minor);
    let discount_minor = compare_at_price_minor
        .map(|compare_at| compare_at.saturating_sub(price_minor).max(0))
        .unwrap_or_default();
    let rating = book.rating;
    let review_count = book.review_count;
    let stock = book.stock;
    let published_at = &book.publish_date;
    let page_count = book.pages;
    let format = book.format.to_ascii_lowercase();
    let language = &book.language;
    let is_bestseller = book.is_bestseller;
    let is_staff_pick = book.is_staff_pick;
    let is_featured = is_bestseller || is_staff_pick;
    let row = db::query!(
        "INSERT INTO books
             (id, publisher_id, category_id, isbn, slug, title, description, sku,
              price_minor, price_currency, discount_minor, compare_at_price_minor,
              cost_minor, low_stock_threshold, stock, format, book_language,
              published_at, page_count, status, is_bestseller, is_staff_pick,
              is_featured, average_rating, review_count, created_at, updated_at)
         VALUES
             ({id}, {publisher_id}, {category_id}, {isbn}, {slug}, {title}, {description},
              {slug}, {price_minor}, 'USD', {discount_minor}, {compare_at_price_minor},
              0, 5, {stock}, {format}, {language}, CAST({published_at} AS date),
              {page_count}, 'published', {is_bestseller}, {is_staff_pick}, {is_featured},
              {rating}, {review_count}, NOW(), NOW())
         ON CONFLICT (slug) DO UPDATE
             SET publisher_id = EXCLUDED.publisher_id,
                 category_id = EXCLUDED.category_id,
                 isbn = EXCLUDED.isbn,
                 title = EXCLUDED.title,
                 description = EXCLUDED.description,
                 sku = EXCLUDED.sku,
                 price_minor = EXCLUDED.price_minor,
                 discount_minor = EXCLUDED.discount_minor,
                 compare_at_price_minor = EXCLUDED.compare_at_price_minor,
                 stock = EXCLUDED.stock,
                 format = EXCLUDED.format,
                 book_language = EXCLUDED.book_language,
                 published_at = EXCLUDED.published_at,
                 page_count = EXCLUDED.page_count,
                 status = EXCLUDED.status,
                 is_bestseller = EXCLUDED.is_bestseller,
                 is_staff_pick = EXCLUDED.is_staff_pick,
                 average_rating = EXCLUDED.average_rating,
                 review_count = EXCLUDED.review_count,
                 updated_at = NOW()
         RETURNING id"
    )
    .select_one()
    .await?
    .ok_or_else(|| laravel::Error::msg("A book seed could not be read back."))?;

    row.try_get("id")
}

async fn upsert_book_image(book_id: Uuid, url: &str, sort_order: i32) -> laravel::Result<()> {
    let id = laravel::str::uuid();
    db::query!(
        "INSERT INTO book_images (id, book_id, url, sort_order, is_primary, created_at, updated_at)
         VALUES ({id}, {book_id}, {url}, {sort_order}, {sort_order} = 0, NOW(), NOW())
         ON CONFLICT (book_id, url) DO UPDATE
             SET sort_order = EXCLUDED.sort_order, updated_at = NOW()"
    )
    .statement()
    .await?;

    Ok(())
}

async fn seed_settings(settings: &Value) -> laravel::Result<()> {
    let id = laravel::str::uuid();
    let key = "storefront";
    db::query!(
        "INSERT INTO settings (id, key, value, created_at, updated_at)
         VALUES ({id}, {key}, {settings}, NOW(), NOW())
         ON CONFLICT (key) DO UPDATE
             SET value = EXCLUDED.value, updated_at = NOW()"
    )
    .statement()
    .await?;

    Ok(())
}

async fn seed_reviews(reviews: &[Review], customer_id: Uuid, book_ids: &HashMap<String, Uuid>) -> laravel::Result<()> {
    for review in reviews {
        let book_id = book_ids.get(&review.book_slug).ok_or_else(|| {
            laravel::Error::msg(format!(
                "The review seed references missing book `{}`.",
                review.book_slug
            ))
        })?;
        let id = laravel::str::uuid();
        let rating = review.rating;
        let title = &review.title;
        let body = &review.body;
        let status = &review.status;
        let verified = review.verified;
        let created_at = &review.created_at;
        db::query!(
            "INSERT INTO reviews
                 (id, book_id, customer_id, rating, title, body, status, verified, created_at, updated_at)
             VALUES
                 ({id}, {book_id}, {customer_id}, {rating}, {title}, {body}, {status}, {verified},
                  CAST({created_at} AS timestamp), NOW())
             ON CONFLICT (book_id, customer_id) DO UPDATE
                 SET rating = EXCLUDED.rating, title = EXCLUDED.title, body = EXCLUDED.body,
                     status = EXCLUDED.status, verified = EXCLUDED.verified, updated_at = NOW()"
        )
        .statement()
        .await?;
    }

    Ok(())
}

async fn seed_banners(banners: &[Banner]) -> laravel::Result<()> {
    for (sort_order, banner) in banners.iter().enumerate() {
        let id = laravel::str::uuid();
        let slug = &banner.slug;
        let content = json!({
            "title": banner.title,
            "link": banner.link,
            "color": banner.color
        });
        let placement = &banner.position;
        let active = banner.active;
        let starts_at = &banner.starts_at;
        let ends_at = &banner.ends_at;
        let sort_order = i32::try_from(sort_order)?;
        db::query!(
            "INSERT INTO banners
                 (id, slug, content, placement, active, sort_order, starts_at, ends_at, created_at, updated_at)
             VALUES
                 ({id}, {slug}, {content}, {placement}, {active}, {sort_order},
                  CAST({starts_at} AS timestamp), CAST({ends_at} AS timestamp), NOW(), NOW())
             ON CONFLICT (slug) DO UPDATE
                 SET content = EXCLUDED.content, placement = EXCLUDED.placement,
                     active = EXCLUDED.active, sort_order = EXCLUDED.sort_order,
                     starts_at = EXCLUDED.starts_at, ends_at = EXCLUDED.ends_at, updated_at = NOW()"
        )
        .statement()
        .await?;
    }

    Ok(())
}

fn money_minor(amount: f64) -> i64 {
    (amount * 100.0).round() as i64
}

fn slugify(value: &str) -> String {
    let mut slug = String::new();
    let mut previous_was_separator = true;

    for character in value.chars() {
        if character.is_ascii_alphanumeric() {
            slug.push(character.to_ascii_lowercase());
            previous_was_separator = false;
        } else if !previous_was_separator {
            slug.push('-');
            previous_was_separator = true;
        }
    }

    if slug.ends_with('-') {
        slug.pop();
    }

    slug
}
