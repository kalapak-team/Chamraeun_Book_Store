use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("publishers", |table| {
            table.uuid("id").primary();
            table.jsonb("name");
            table.string("website").nullable();
            table.timestamps();
            table.soft_deletes();
        })
        .await?;

    tx.schema()
        .create("categories", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("parent_id")
                .nullable()
                .references("categories")
                .null_on_delete();
            table.jsonb("name");
            table.string("slug").unique();
            table.jsonb("description").nullable();
            table.jsonb("seo").nullable();
            table.integer("sort_order").default(0);
            table.boolean("is_active").default(true);
            table.timestamps();
            table.soft_deletes();

            table.index("parent_id");
        })
        .await?;

    tx.schema()
        .create("authors", |table| {
            table.uuid("id").primary();
            table.jsonb("name");
            table.jsonb("bio").nullable();
            table.string("slug").nullable().unique();
            table.timestamps();
            table.soft_deletes();
        })
        .await?;

    tx.schema()
        .create("tags", |table| {
            table.uuid("id").primary();
            table.jsonb("name");
            table.string("slug").unique();
            table.timestamps();
            table.soft_deletes();
        })
        .await?;

    tx.schema()
        .create("books", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("publisher_id")
                .nullable()
                .references("publishers")
                .null_on_delete();
            table
                .foreign_uuid("category_id")
                .nullable()
                .references("categories")
                .null_on_delete();
            table.string("isbn").nullable().unique();
            table.jsonb("title");
            table.jsonb("description").nullable();
            table.string("sku").unique();
            table.big_integer("price_minor");
            table.char("price_currency").length(3);
            table.big_integer("discount_minor").default(0);
            table.integer("stock").default(0);
            table.string("format");
            table.string("book_language").nullable();
            table.date("published_at").nullable();
            table.integer("page_count").nullable();
            table.string("status").default("draft");
            table.jsonb("seo").nullable();
            table.timestamps();
            table.soft_deletes();

            table.index(["status", "published_at"]);
            table.index(["category_id", "status"]);
            table.index("publisher_id");
        })
        .await?;

    tx.schema()
        .create("author_book", |table| {
            table.foreign_uuid("book_id").constrained().cascade_on_delete();
            table.foreign_uuid("author_id").constrained().cascade_on_delete();
            table.integer("sort_order").default(0);
            table.primary(["book_id", "author_id"]);
        })
        .await?;

    tx.schema()
        .create("book_tag", |table| {
            table.foreign_uuid("book_id").constrained().cascade_on_delete();
            table.foreign_uuid("tag_id").constrained().cascade_on_delete();
            table.primary(["book_id", "tag_id"]);
        })
        .await?;

    tx.schema()
        .create("book_images", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("book_id").constrained().cascade_on_delete();
            table.string("url");
            table.integer("sort_order").default(0);
            table.boolean("is_primary").default(false);
            table.timestamps();

            table.index(["book_id", "sort_order"]);
        })
        .await?;

    Ok(())
}
