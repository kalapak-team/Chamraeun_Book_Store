use laravel::db;
use laravel::http::StatusCode;
use laravel::prelude::*;
use serde_json::json;

use crate::http::errors::AppError;

pub async fn show() -> laravel::Result<Json<serde_json::Value>> {
    if let Err(error) = db::query!("SELECT 1").select().await {
        tracing::error!(error = %error, "Database health probe failed");
        return Err(laravel::Error::new(
            StatusCode::SERVICE_UNAVAILABLE,
            AppError::DatabaseUnavailable,
        ));
    }

    Ok(Json(json!({
        "success": true,
        "message": "Database connection is healthy",
        "data": { "database": "connected" },
        "meta": {},
        "errors": []
    })))
}
