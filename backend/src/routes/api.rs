use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::health;

pub fn routes(route: &mut Router) {
    route.get("/version", async || {
        Json(json!({
            "success": true,
            "message": "API version",
            "data": { "laravel": laravel::VERSION },
            "meta": {},
            "errors": []
        }))
    });
    route.get("/health", health::show);
}
