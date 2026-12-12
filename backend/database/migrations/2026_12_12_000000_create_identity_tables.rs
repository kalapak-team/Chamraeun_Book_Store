use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("users", |table| {
            table.uuid("id").primary();
            table.string("name");
            table.string("email").unique();
            table.string("password");
            table.timestamp("email_verified_at").nullable();
            table.remember_token();
            table.string("status").default("active");
            table.timestamps();
            table.soft_deletes();
        })
        .await?;

    tx.schema()
        .create("roles", |table| {
            table.uuid("id").primary();
            table.string("name").unique();
            table.string("description").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("permissions", |table| {
            table.uuid("id").primary();
            table.string("name").unique();
            table.string("description").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("role_user", |table| {
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.foreign_uuid("role_id").constrained().cascade_on_delete();
            table.primary(["user_id", "role_id"]);
            table.timestamp("created_at").use_current();
        })
        .await?;

    tx.schema()
        .create("permission_role", |table| {
            table
                .foreign_uuid("role_id")
                .constrained()
                .cascade_on_delete();
            table
                .foreign_uuid("permission_id")
                .constrained()
                .cascade_on_delete();
            table.primary(["role_id", "permission_id"]);
            table.timestamp("created_at").use_current();
        })
        .await?;

    tx.schema()
        .create("api_tokens", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.string("token_hash").unique();
            table.string("audience");
            table.timestamp("expires_at").nullable();
            table.timestamp("revoked_at").nullable();
            table.timestamp("last_used_at").nullable();
            table.timestamp("created_at").use_current();

            table.index(["user_id", "expires_at"]);
        })
        .await?;

    tx.schema()
        .create("password_reset_tokens", |table| {
            table
                .foreign_uuid("user_id")
                .primary()
                .constrained()
                .cascade_on_delete();
            table.string("token_hash");
            table.timestamp("expires_at");
            table.timestamp("created_at").use_current();
        })
        .await?;

    tx.schema()
        .create("customers", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("user_id")
                .unique()
                .constrained()
                .cascade_on_delete();
            table.jsonb("name");
            table.string("phone").nullable();
            table.string("status").default("active");
            table.timestamps();
            table.soft_deletes();
        })
        .await?;

    tx.schema()
        .create("addresses", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("customer_id")
                .constrained()
                .cascade_on_delete();
            table.jsonb("address");
            table.boolean("is_default").default(false);
            table.timestamps();

            table.index(["customer_id", "is_default"]);
        })
        .await?;

    Ok(())
}
