use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.query("ALTER TABLE author_book RENAME TO book_authors")
        .statement()
        .await?;
    tx.query(
        "CREATE VIEW author_book AS
         SELECT book_id, author_id, sort_order FROM book_authors",
    )
    .statement()
    .await?;

    tx.query("ALTER TABLE password_reset_tokens RENAME TO password_resets")
        .statement()
        .await?;
    tx.query(
        "CREATE VIEW password_reset_tokens AS
         SELECT user_id, token_hash, expires_at, created_at FROM password_resets",
    )
    .statement()
    .await?;

    tx.query("ALTER TABLE inventory_movements RENAME TO stock_adjustments")
        .statement()
        .await?;
    tx.query(
        "CREATE VIEW inventory_movements AS
         SELECT id, book_id, user_id, quantity_delta, reason, note, created_at
         FROM stock_adjustments",
    )
    .statement()
    .await?;

    tx.query("ALTER TABLE activity_logs RENAME TO audit_logs")
        .statement()
        .await?;
    tx.query(
        "CREATE VIEW activity_logs AS
         SELECT id, user_id, action, subject_type, subject_id, changes, ip_address, created_at
         FROM audit_logs",
    )
    .statement()
    .await?;

    tx.query("ALTER TABLE users ADD COLUMN password_hash text")
        .statement()
        .await?;
    tx.query("UPDATE users SET password_hash = password WHERE password_hash IS NULL")
        .statement()
        .await?;
    tx.query("ALTER TABLE users ALTER COLUMN password_hash SET NOT NULL")
        .statement()
        .await?;

    tx.query(
        "ALTER TABLE books
         ADD COLUMN slug text,
         ADD COLUMN title_en text GENERATED ALWAYS AS (title ->> 'en') STORED,
         ADD COLUMN title_km text GENERATED ALWAYS AS (title ->> 'km') STORED,
         ADD COLUMN description_en text GENERATED ALWAYS AS (description ->> 'en') STORED,
         ADD COLUMN description_km text GENERATED ALWAYS AS (description ->> 'km') STORED,
         ADD COLUMN compare_at_price_minor bigint,
         ADD COLUMN cost_minor bigint NOT NULL DEFAULT 0,
         ADD COLUMN low_stock_threshold integer NOT NULL DEFAULT 5,
         ADD COLUMN is_bestseller boolean NOT NULL DEFAULT false,
         ADD COLUMN is_staff_pick boolean NOT NULL DEFAULT false,
         ADD COLUMN is_featured boolean NOT NULL DEFAULT false,
         ADD COLUMN sold_count integer NOT NULL DEFAULT 0,
         ADD COLUMN average_rating numeric(3, 2) NOT NULL DEFAULT 0,
         ADD COLUMN review_count integer NOT NULL DEFAULT 0",
    )
    .statement()
    .await?;
    tx.query(
        "UPDATE books
         SET slug = regexp_replace(lower(coalesce(title ->> 'en', 'book')), '[^a-z0-9]+', '-', 'g')
             || '-' || left(id::text, 8)
         WHERE slug IS NULL",
    )
    .statement()
    .await?;

    tx.query(
        "ALTER TABLE authors
         ADD COLUMN name_en text GENERATED ALWAYS AS (name ->> 'en') STORED,
         ADD COLUMN name_km text GENERATED ALWAYS AS (name ->> 'km') STORED,
         ADD COLUMN bio_en text GENERATED ALWAYS AS (bio ->> 'en') STORED,
         ADD COLUMN bio_km text GENERATED ALWAYS AS (bio ->> 'km') STORED",
    )
    .statement()
    .await?;

    tx.query(
        "ALTER TABLE publishers
         ADD COLUMN slug text,
         ADD COLUMN name_en text GENERATED ALWAYS AS (name ->> 'en') STORED,
         ADD COLUMN name_km text GENERATED ALWAYS AS (name ->> 'km') STORED,
         ADD COLUMN email text,
         ADD COLUMN country text",
    )
    .statement()
    .await?;
    tx.query(
        "UPDATE publishers
         SET slug = regexp_replace(lower(coalesce(name ->> 'en', 'publisher')), '[^a-z0-9]+', '-', 'g')
             || '-' || left(id::text, 8)
         WHERE slug IS NULL",
    )
    .statement()
    .await?;

    tx.query(
        "ALTER TABLE categories
         ADD COLUMN name_en text GENERATED ALWAYS AS (name ->> 'en') STORED,
         ADD COLUMN name_km text GENERATED ALWAYS AS (name ->> 'km') STORED,
         ADD COLUMN description_en text GENERATED ALWAYS AS (description ->> 'en') STORED,
         ADD COLUMN description_km text GENERATED ALWAYS AS (description ->> 'km') STORED,
         ADD COLUMN icon text,
         ADD COLUMN color varchar(7)",
    )
    .statement()
    .await?;

    tx.query(
        "ALTER TABLE customers
         ADD COLUMN name_en text GENERATED ALWAYS AS (name ->> 'en') STORED,
         ADD COLUMN name_km text GENERATED ALWAYS AS (name ->> 'km') STORED",
    )
    .statement()
    .await?;

    tx.query(
        "ALTER TABLE tags
         ADD COLUMN name_en text GENERATED ALWAYS AS (name ->> 'en') STORED,
         ADD COLUMN name_km text GENERATED ALWAYS AS (name ->> 'km') STORED",
    )
    .statement()
    .await?;

    tx.query(
        "ALTER TABLE pages
         ADD COLUMN title_en text GENERATED ALWAYS AS (title ->> 'en') STORED,
         ADD COLUMN title_km text GENERATED ALWAYS AS (title ->> 'km') STORED,
         ADD COLUMN body_en text GENERATED ALWAYS AS (body ->> 'en') STORED,
         ADD COLUMN body_km text GENERATED ALWAYS AS (body ->> 'km') STORED",
    )
    .statement()
    .await?;

    tx.query(
        "ALTER TABLE banners
         ADD COLUMN slug text,
         ADD COLUMN title_en text GENERATED ALWAYS AS (content -> 'title' ->> 'en') STORED,
         ADD COLUMN title_km text GENERATED ALWAYS AS (content -> 'title' ->> 'km') STORED",
    )
    .statement()
    .await?;
    tx.query(
        "UPDATE banners
         SET slug = 'legacy-' || left(id::text, 8)
         WHERE slug IS NULL",
    )
    .statement()
    .await?;

    tx.query(
        "ALTER TABLE reviews
         ADD COLUMN title text,
         ADD COLUMN verified boolean NOT NULL DEFAULT false",
    )
    .statement()
    .await?;

    tx.schema()
        .create("book_categories", |table| {
            table.foreign_uuid("book_id").constrained().cascade_on_delete();
            table
                .foreign_uuid("category_id")
                .constrained()
                .cascade_on_delete();
            table.integer("sort_order").default(0);
            table.primary(["book_id", "category_id"]);
            table.index(["category_id", "book_id"]);
        })
        .await?;
    tx.query(
        "INSERT INTO book_categories (book_id, category_id, sort_order)
         SELECT id, category_id, 0 FROM books WHERE category_id IS NOT NULL
         ON CONFLICT (book_id, category_id) DO NOTHING",
    )
    .statement()
    .await?;

    tx.schema()
        .create("refresh_tokens", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.string("token_hash").unique();
            table.string("audience");
            table.timestamp("expires_at");
            table.timestamp("revoked_at").nullable();
            table.timestamp("last_used_at").nullable();
            table.timestamp("created_at").use_current();
            table.index(["user_id", "audience", "expires_at"]);
        })
        .await?;

    tx.query("ALTER TABLE books ALTER COLUMN slug SET NOT NULL")
        .statement()
        .await?;
    tx.query("ALTER TABLE publishers ALTER COLUMN slug SET NOT NULL")
        .statement()
        .await?;
    tx.query("ALTER TABLE banners ALTER COLUMN slug SET NOT NULL")
        .statement()
        .await?;
    tx.query("CREATE UNIQUE INDEX books_slug_unique ON books (slug)")
        .statement()
        .await?;
    tx.query(
        "CREATE UNIQUE INDEX publishers_slug_unique ON publishers (slug)",
    )
    .statement()
    .await?;
    tx.query("CREATE UNIQUE INDEX banners_slug_unique ON banners (slug)")
        .statement()
        .await?;
    tx.query("CREATE UNIQUE INDEX book_images_book_url_unique ON book_images (book_id, url)")
        .statement()
        .await?;

    tx.query("CREATE EXTENSION IF NOT EXISTS pg_trgm")
        .statement()
        .await?;
    tx.query(
        "CREATE INDEX books_title_en_trgm_gin ON books USING GIN (title_en gin_trgm_ops)",
    )
    .statement()
    .await?;
    tx.query(
        "CREATE INDEX books_title_km_trgm_gin ON books USING GIN (title_km gin_trgm_ops)",
    )
    .statement()
    .await?;
    tx.query("CREATE INDEX books_isbn_trgm_gin ON books USING GIN (isbn gin_trgm_ops)")
        .statement()
        .await?;
    tx.query(
        "CREATE INDEX authors_name_en_trgm_gin ON authors USING GIN (name_en gin_trgm_ops)",
    )
    .statement()
    .await?;
    tx.query(
        "CREATE INDEX authors_name_km_trgm_gin ON authors USING GIN (name_km gin_trgm_ops)",
    )
    .statement()
    .await?;
    tx.query("SELECT refresh_book_search_vector(id) FROM books")
        .statement()
        .await?;

    Ok(())
}
