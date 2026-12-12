use argon2::{
    Argon2,
    password_hash::{PasswordHasher, SaltString},
};
use laravel::config::Section;
use laravel::db::{self, seeder};
use laravel::str::Uuid;
use rand_core::OsRng;
use serde_json::json;
use std::collections::HashMap;

mod catalog;

#[derive(Clone, Debug, Section)]
struct SeedCredentials {
    #[env("SEED_ADMIN_EMAIL", default = "admin@chamraeunbookstore.local")]
    admin_email: String,
    #[env("SEED_ADMIN_NAME", default = "Sokha Chan")]
    admin_name: String,
    #[env("SEED_ADMIN_PASSWORD")]
    admin_password: Option<String>,
    #[env("SEED_CUSTOMER_EMAIL", default = "customer@chamraeunbookstore.local")]
    customer_email: String,
    #[env("SEED_CUSTOMER_NAME", default = "Demo Customer")]
    customer_name: String,
    #[env("SEED_CUSTOMER_PASSWORD")]
    customer_password: Option<String>,
}

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let app_config = laravel::config();
    let credentials = app_config.section::<SeedCredentials>();
    let admin_password = required_seed_password(credentials.admin_password.as_deref(), "SEED_ADMIN_PASSWORD")?;
    let customer_password = required_seed_password(credentials.customer_password.as_deref(), "SEED_CUSTOMER_PASSWORD")?;

    let roles = seed_roles_and_permissions().await?;
    let admin_hash = hash_password(admin_password)?;
    let customer_hash = hash_password(customer_password)?;

    let admin_id = ensure_user(&credentials.admin_name, &credentials.admin_email, &admin_hash).await?;
    let customer_user_id = ensure_user(&credentials.customer_name, &credentials.customer_email, &customer_hash).await?;
    assign_role(admin_id, roles["super_admin"]).await?;
    let customer_id = ensure_customer(customer_user_id, &credentials.customer_name).await?;
    assign_role(customer_user_id, roles["customer"]).await?;

    catalog::seed(customer_id).await
}

fn required_seed_password<'a>(password: Option<&'a str>, variable: &str) -> laravel::Result<&'a str> {
    let password = password.filter(|password| password.len() >= 12).ok_or_else(|| {
        laravel::Error::msg(format!(
            "Set {variable} in backend/.env to a unique password of at least 12 characters before seeding."
        ))
    })?;

    Ok(password)
}

fn hash_password(password: &str) -> laravel::Result<String> {
    let salt = SaltString::generate(&mut OsRng);
    let password_hash = Argon2::default()
        .hash_password(password.as_bytes(), &salt)
        .map_err(|error| laravel::Error::msg(format!("Failed to hash a seed password: {error}")))?;

    Ok(password_hash.to_string())
}

async fn seed_roles_and_permissions() -> laravel::Result<HashMap<String, Uuid>> {
    let mut role_ids = HashMap::new();
    for (name, description) in [
        ("super_admin", "Full system access"),
        ("admin", "Store administration"),
        ("staff", "Catalog, orders, and inventory operations"),
        ("customer", "Customer account and shopping access"),
    ] {
        let id = laravel::str::uuid();
        let row = db::query!(
            "INSERT INTO roles (id, name, description, created_at, updated_at)
             VALUES ({id}, {name}, {description}, NOW(), NOW())
             ON CONFLICT (name) DO UPDATE
                 SET description = EXCLUDED.description, updated_at = NOW()
             RETURNING id"
        )
        .select_one()
        .await?
        .ok_or_else(|| laravel::Error::msg("The role seed could not be read back."))?;
        role_ids.insert(name.to_owned(), row.try_get("id")?);
    }

    let permissions = [
        ("catalog.read", "View the public catalog"),
        ("catalog.manage", "Manage books and catalog data"),
        ("orders.manage", "Manage orders and shipments"),
        ("inventory.manage", "Manage inventory and stock adjustments"),
        ("customers.manage", "Manage customer accounts"),
        ("marketing.manage", "Manage promotions and storefront content"),
        ("settings.manage", "Manage store settings"),
        ("users.manage", "Manage staff and roles"),
        ("audit.read", "View audit history"),
    ];
    let mut permission_ids = HashMap::new();
    for (name, description) in permissions {
        let id = laravel::str::uuid();
        let row = db::query!(
            "INSERT INTO permissions (id, name, description, created_at, updated_at)
             VALUES ({id}, {name}, {description}, NOW(), NOW())
             ON CONFLICT (name) DO UPDATE
                 SET description = EXCLUDED.description, updated_at = NOW()
             RETURNING id"
        )
        .select_one()
        .await?
        .ok_or_else(|| laravel::Error::msg("The permission seed could not be read back."))?;
        permission_ids.insert(name.to_owned(), row.try_get("id")?);
    }

    for permission in permissions {
        assign_permission(role_ids["super_admin"], permission_ids[permission.0]).await?;
    }
    for permission in [
        "catalog.read",
        "catalog.manage",
        "orders.manage",
        "inventory.manage",
        "customers.manage",
        "marketing.manage",
        "settings.manage",
        "audit.read",
    ] {
        assign_permission(role_ids["admin"], permission_ids[permission]).await?;
    }
    for permission in [
        "catalog.read",
        "catalog.manage",
        "orders.manage",
        "inventory.manage",
        "customers.manage",
        "marketing.manage",
    ] {
        assign_permission(role_ids["staff"], permission_ids[permission]).await?;
    }
    assign_permission(role_ids["customer"], permission_ids["catalog.read"]).await?;

    Ok(role_ids)
}

async fn assign_permission(role_id: Uuid, permission_id: Uuid) -> laravel::Result<()> {
    db::query!(
        "INSERT INTO permission_role (role_id, permission_id, created_at)
         VALUES ({role_id}, {permission_id}, NOW())
         ON CONFLICT (role_id, permission_id) DO NOTHING"
    )
    .statement()
    .await?;

    Ok(())
}

async fn assign_role(user_id: Uuid, role_id: Uuid) -> laravel::Result<()> {
    db::query!(
        "INSERT INTO role_user (user_id, role_id, created_at)
         VALUES ({user_id}, {role_id}, NOW())
         ON CONFLICT (user_id, role_id) DO NOTHING"
    )
    .statement()
    .await?;

    Ok(())
}

async fn ensure_user(name: &str, email: &str, password_hash: &str) -> laravel::Result<Uuid> {
    let email = email.trim().to_ascii_lowercase();
    if !email.contains('@') {
        return Err(laravel::Error::msg(
            "Seed account email addresses must be valid email-shaped values.",
        ));
    }

    let id = laravel::str::uuid();
    let row = db::query!(
        "INSERT INTO users
             (id, name, email, password, password_hash, status, created_at, updated_at)
         VALUES
             ({id}, {name}, {email}, {password_hash}, {password_hash}, 'active', NOW(), NOW())
         ON CONFLICT (email) DO UPDATE
             SET name = EXCLUDED.name, status = 'active', updated_at = NOW()
         RETURNING id"
    )
    .select_one()
    .await?
    .ok_or_else(|| laravel::Error::msg("The seed account could not be read back."))?;

    row.try_get("id")
}

async fn ensure_customer(user_id: Uuid, name: &str) -> laravel::Result<Uuid> {
    let id = laravel::str::uuid();
    let localized_name = json!({ "en": name, "km": name });
    let row = db::query!(
        "INSERT INTO customers (id, user_id, name, status, created_at, updated_at)
         VALUES ({id}, {user_id}, {localized_name}, 'active', NOW(), NOW())
         ON CONFLICT (user_id) DO UPDATE
             SET name = EXCLUDED.name, status = 'active', updated_at = NOW()
         RETURNING id"
    )
    .select_one()
    .await?
    .ok_or_else(|| laravel::Error::msg("The seed customer could not be read back."))?;

    row.try_get("id")
}
