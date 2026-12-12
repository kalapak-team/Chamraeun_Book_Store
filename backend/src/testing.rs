use laravel::Application;
use laravel::foundation::ApplicationBuilder;

/// Create a fresh application for tests, reading `.env.testing` or `.env` with the overrides below.
pub fn create() -> Application {
    configure().create()
}

pub fn configure() -> ApplicationBuilder {
    crate::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .with_envs([
            ("APP_ENV", "testing"),
            ("APP_DEBUG", "true"),
            ("BCRYPT_ROUNDS", "4"),
            ("BROADCAST_CONNECTION", "discard"),
            ("CACHE_STORE", "memory"),
            ("FEATURE_STORE", "memory"),
            ("MAIL_MAILER", "log"),
            ("OTEL_SDK_DISABLED", "true"),
            ("QUEUE_CONNECTION", "sync"),
            ("SEARCH_ENGINE", "database"),
            ("SEED_ADMIN_EMAIL", "phase1-admin@example.test"),
            ("SEED_ADMIN_NAME", "Phase One Admin"),
            ("SEED_ADMIN_PASSWORD", "test-admin-password-only"),
            ("SEED_CUSTOMER_EMAIL", "phase1-customer@example.test"),
            ("SEED_CUSTOMER_NAME", "Phase One Customer"),
            ("SEED_CUSTOMER_PASSWORD", "test-customer-password-only"),
            ("SESSION_DRIVER", "memory"),
            ("SMS_SENDER", "log"),
            ("WORKFLOW_STORE", "memory"),
        ])
        .refresh_database()
}
