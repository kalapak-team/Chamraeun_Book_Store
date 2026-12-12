use laravel::db;
use laravel::prelude::*;
use serde_json::json;

pub async fn show() -> laravel::Result<Json<serde_json::Value>> {
    db::query!("SELECT 1").select().await?;

    Ok(Json(json!({
        "success": true,
        "message": "Database connection is healthy",
        "data": { "database": "connected" },
        "meta": {},
        "errors": []
    })))
}
