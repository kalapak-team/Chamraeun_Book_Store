use laravel::http::{Next, Request, Response, middleware};

#[middleware]
pub async fn add_request_context(request: Request, next: Next) -> Response {
    let request_id = laravel::str::ulid().to_string();
    laravel::context::add("request_id", request_id.clone());

    let response = next.run(request).await;

    tracing::info!("HTTP request completed");

    response.with_header("x-request-id", request_id)
}
