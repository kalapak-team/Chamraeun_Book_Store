use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("carts", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("customer_id")
                .nullable()
                .references("customers")
                .cascade_on_delete();
            table.string("session_key").nullable().unique();
            table.timestamps();

            table.index("customer_id");
        })
        .await?;

    tx.schema()
        .create("cart_items", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("cart_id").constrained().cascade_on_delete();
            table
                .foreign_uuid("book_id")
                .constrained()
                .restrict_on_delete();
            table.integer("quantity").default(1);
            table.timestamps();

            table.unique(["cart_id", "book_id"]);
        })
        .await?;

    tx.schema()
        .create("coupons", |table| {
            table.uuid("id").primary();
            table.string("code").unique();
            table.string("type");
            table.big_integer("value_minor");
            table.char("currency").length(3).nullable();
            table.timestamp("starts_at").nullable();
            table.timestamp("ends_at").nullable();
            table.integer("usage_limit").nullable();
            table.integer("usage_count").default(0);
            table.timestamps();
            table.soft_deletes();
        })
        .await?;

    tx.schema()
        .create("orders", |table| {
            table.uuid("id").primary();
            table.string("order_number").unique();
            table
                .foreign_uuid("customer_id")
                .constrained()
                .restrict_on_delete();
            table
                .foreign_uuid("coupon_id")
                .nullable()
                .references("coupons")
                .null_on_delete();
            table.string("status").default("pending");
            table.jsonb("shipping_address_snapshot");
            table.jsonb("billing_address_snapshot").nullable();
            table.big_integer("subtotal_minor");
            table.char("subtotal_currency").length(3);
            table.big_integer("shipping_minor").default(0);
            table.char("shipping_currency").length(3);
            table.big_integer("discount_minor").default(0);
            table.char("discount_currency").length(3);
            table.big_integer("total_minor");
            table.char("total_currency").length(3);
            table.decimal("exchange_rate", 18, 8).nullable();
            table.text("customer_note").nullable();
            table.timestamps();

            table.index(["customer_id", "created_at"]);
            table.index(["status", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("order_items", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("order_id").constrained().cascade_on_delete();
            table
                .foreign_uuid("book_id")
                .constrained()
                .restrict_on_delete();
            table.integer("quantity");
            table.big_integer("unit_price_minor");
            table.char("currency").length(3);
            table.big_integer("line_total_minor");
            table.jsonb("book_snapshot").nullable();
            table.timestamp("created_at").use_current();

            table.index("book_id");
        })
        .await?;

    tx.schema()
        .create("payments", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("order_id").constrained().cascade_on_delete();
            table.string("provider");
            table.string("provider_reference").nullable();
            table.string("status").default("pending");
            table.big_integer("amount_minor");
            table.char("currency").length(3);
            table.jsonb("provider_payload").nullable();
            table.timestamps();

            table.index(["order_id", "status"]);
        })
        .await?;

    tx.schema()
        .create("shipments", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("order_id").constrained().cascade_on_delete();
            table.string("carrier").nullable();
            table.string("tracking_number").nullable();
            table.string("status").default("pending");
            table.timestamp("shipped_at").nullable();
            table.timestamp("delivered_at").nullable();
            table.timestamps();

            table.index(["order_id", "status"]);
            table.index("tracking_number");
        })
        .await?;

    tx.schema()
        .create("reviews", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("book_id").constrained().cascade_on_delete();
            table
                .foreign_uuid("customer_id")
                .constrained()
                .cascade_on_delete();
            table.integer("rating");
            table.text("body").nullable();
            table.string("status").default("pending");
            table.timestamps();

            table.unique(["book_id", "customer_id"]);
            table.index(["status", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("wishlists", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("customer_id")
                .constrained()
                .cascade_on_delete();
            table.foreign_uuid("book_id").constrained().cascade_on_delete();
            table.timestamp("created_at").use_current();

            table.unique(["customer_id", "book_id"]);
            table.index(["customer_id", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("inventory_movements", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("book_id")
                .constrained()
                .restrict_on_delete();
            table
                .foreign_uuid("user_id")
                .nullable()
                .references("users")
                .null_on_delete();
            table.integer("quantity_delta");
            table.string("reason");
            table.text("note").nullable();
            table.timestamp("created_at").use_current();

            table.index(["book_id", "created_at"]);
            table.index("user_id");
        })
        .await?;

    Ok(())
}
