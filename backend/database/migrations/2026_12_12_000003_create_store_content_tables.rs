use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("banners", |table| {
            table.uuid("id").primary();
            table.jsonb("content");
            table.string("placement");
            table.boolean("active").default(false);
            table.integer("sort_order").default(0);
            table.timestamp("starts_at").nullable();
            table.timestamp("ends_at").nullable();
            table.timestamps();

            table.index(["placement", "active", "sort_order"]);
        })
        .await?;

    tx.schema()
        .create("pages", |table| {
            table.uuid("id").primary();
            table.string("slug").unique();
            table.jsonb("title");
            table.jsonb("body");
            table.string("status").default("draft");
            table.jsonb("seo").nullable();
            table.timestamps();
            table.soft_deletes();
        })
        .await?;

    tx.schema()
        .create("settings", |table| {
            table.uuid("id").primary();
            table.string("key").unique();
            table.jsonb("value");
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("contact_messages", |table| {
            table.uuid("id").primary();
            table.string("name");
            table.string("email");
            table.string("subject").nullable();
            table.text("body");
            table.string("status").default("new");
            table
                .foreign_uuid("handled_by")
                .nullable()
                .references("users")
                .null_on_delete();
            table.timestamp("handled_at").nullable();
            table.timestamps();

            table.index(["status", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("activity_logs", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("user_id")
                .nullable()
                .references("users")
                .null_on_delete();
            table.string("action");
            table.string("subject_type").nullable();
            table.uuid("subject_id").nullable();
            table.jsonb("changes").nullable();
            table.ip_address("ip_address").nullable();
            table.timestamp("created_at").use_current();

            table.index(["user_id", "created_at"]);
            table.index(["subject_type", "subject_id"]);
        })
        .await?;

    tx.schema()
        .create("notifications", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("customer_id")
                .constrained()
                .cascade_on_delete();
            table.string("channel");
            table.jsonb("payload");
            table.timestamp("read_at").nullable();
            table.timestamp("created_at").use_current();

            table.index(["customer_id", "read_at", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("newsletter_subscribers", |table| {
            table.uuid("id").primary();
            table.string("email").unique();
            table.string("status").default("subscribed");
            table.timestamp("subscribed_at").use_current();
            table.timestamp("unsubscribed_at").nullable();
            table.timestamps();
        })
        .await?;

    Ok(())
}
