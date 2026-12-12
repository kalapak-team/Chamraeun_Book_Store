use laravel::testing::prelude::*;

#[laravel::test]
async fn the_health_route_verifies_the_database(app: Application) {
    app.get("/api/v1/health").await.assert_ok().assert_json(json!({
        "success": true,
        "message": "Database connection is healthy",
        "data": { "database": "connected" },
        "meta": {},
        "errors": []
    }));
}

#[laravel::test]
async fn the_api_reports_laravels_version(app: Application) {
    app.get("/api/v1/version").await.assert_ok().assert_json(json!({
        "success": true,
        "message": "API version",
        "data": { "laravel": laravel::VERSION },
        "meta": {},
        "errors": []
    }));
}

#[laravel::test]
async fn the_database_seeder_is_repeatable(_application: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let first_book_count = count_rows("books").await?;
    let first_category_count = count_rows("categories").await?;
    let first_author_count = count_rows("authors").await?;
    let first_review_count = count_rows("reviews").await?;
    let first_banner_count = count_rows("banners").await?;

    assert_eq!(first_book_count, 24);
    assert_eq!(first_category_count, 16);
    assert_eq!(first_author_count, 24);
    assert_eq!(first_review_count, 2);
    assert_eq!(first_banner_count, 3);

    let admin_email = "phase1-admin@example.test";
    let password_hash: String = laravel::db::query!("SELECT password_hash FROM users WHERE email = {admin_email}")
        .scalar()
        .await?
        .ok_or_else(|| laravel::Error::msg("The test admin seed is missing."))?;
    assert!(password_hash.starts_with("$argon2id$"));

    app::seeders::database().await?;
    assert_eq!(count_rows("books").await?, first_book_count);
    assert_eq!(count_rows("categories").await?, first_category_count);
    assert_eq!(count_rows("authors").await?, first_author_count);
    assert_eq!(count_rows("reviews").await?, first_review_count);
    assert_eq!(count_rows("banners").await?, first_banner_count);

    Ok(())
}

async fn count_rows(table: &str) -> laravel::Result<i64> {
    let count = match table {
        "books" => {
            laravel::db::query!("SELECT COUNT(*) FROM books")
                .scalar::<i64>()
                .await?
        }
        "categories" => {
            laravel::db::query!("SELECT COUNT(*) FROM categories")
                .scalar::<i64>()
                .await?
        }
        "authors" => {
            laravel::db::query!("SELECT COUNT(*) FROM authors")
                .scalar::<i64>()
                .await?
        }
        "reviews" => {
            laravel::db::query!("SELECT COUNT(*) FROM reviews")
                .scalar::<i64>()
                .await?
        }
        "banners" => {
            laravel::db::query!("SELECT COUNT(*) FROM banners")
                .scalar::<i64>()
                .await?
        }
        _ => return Err(laravel::Error::msg("Unsupported table in test helper.")),
    };

    Ok(count.unwrap_or_default())
}
