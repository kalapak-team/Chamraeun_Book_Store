use laravel::Application;
use laravel::foundation::ApplicationBuilder;

use crate::routes;

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(laravel::db::migrations!("database/migrations"))
        .with_errors(|errors, _| crate::http::errors::configure(errors))
        .with_middleware(|middleware, _| {
            middleware.append(crate::http::request_context::add_request_context);
        })
        .with_routing(|routing, _| {
            routing.api(routes::api::routes).api_prefix("/api/v1").health("/up");
        })
}

pub fn create() -> Application {
    configure().create()
}
