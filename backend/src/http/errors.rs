use laravel::errors::{Errors, Status};
use laravel::http::{IntoResponse, Json, Request, StatusCode};
use laravel::validation::InvalidInput;
use serde_json::json;

#[derive(Debug, thiserror::Error, Status)]
pub enum AppError {
    #[error("The database is unavailable.")]
    #[status(503)]
    DatabaseUnavailable,

    #[error("The requested resource was not found.")]
    #[status(404)]
    NotFound,

    #[error("The request conflicts with the current resource state.")]
    #[status(409)]
    Conflict,
}

pub fn configure(errors: &mut Errors) {
    errors
        .render(|error: &InvalidInput, request: &Request, status: StatusCode| {
            if !is_api_request(request) {
                return None;
            }

            Some(
                (
                    status,
                    Json(json!({
                        "success": false,
                        "message": error.to_string(),
                        "data": null,
                        "meta": {},
                        "errors": error.errors()
                    })),
                )
                    .into_response(),
            )
        })
        .render(|error: &AppError, request: &Request, status: StatusCode| {
            if !is_api_request(request) {
                return None;
            }

            Some(
                (
                    status,
                    Json(json!({
                        "success": false,
                        "message": error.to_string(),
                        "data": null,
                        "meta": {},
                        "errors": []
                    })),
                )
                    .into_response(),
            )
        });
}

fn is_api_request(request: &Request) -> bool {
    request.path() == "/api/v1" || request.path().starts_with("/api/v1/")
}
