# Implementation Roadmap

## Phase 0: Planning — complete, pending approval

- Save the master prompt and repository conventions
- Define the four application/documentation directories
- Design the PostgreSQL ER model, including auth tokens and explicit join tables
- Inventory versioned public, customer, and admin API endpoints
- Verify Laravel Rust auth capabilities against its official 0.x documentation and select a custom `RequestGuard` strategy for the JSON API
- Produce this roadmap
- Stop for approval

## Phase 1: Foundation and database connection

- Scaffold `backend`, `admin-frontend`, and `user-frontend`; do not add a PostgreSQL Docker service
- Add environment examples and ignore rules
- Configure PostgreSQL for `chamraeunbookstore_db`
- Add `/api/v1/health`
- Configure Tailwind design tokens, i18n, linting, formatting, tests, and CI workflows
- Verify all applications start and the health check confirms database connectivity

## Phase 2: Database and authentication

- Implement migrations and all required models, including explicit association tables and API token storage
- Add seeders for an administrator, roles/permissions, catalog taxonomies, and 30+ sample books
- Implement registration, customer/admin login contexts, logout/revocation, email verification, password reset, role policies, uniform responses, CORS, CSRF protection, validation, and rate limits
- Configure the separate `chamraeunbookstore_test_db` for tests
- Run migrations and document pgAdmin-visible tables

## Phase 3: Backend modules

- Implement catalog, search, cart, checkout, orders, shipments, payment methods and provider interface, coupons, reviews, marketing, pages, settings, inventory, reports, contact, and newsletter APIs
- Implement PostgreSQL full-text search and documented filtering/sorting/pagination
- Generate `docs/openapi.yaml`
- Add feature tests for each module

## Phase 4: Shared design system

- Build reusable UI components and consistent design tokens in both Nuxt apps
- Create storefront and admin layouts
- Add dark mode and EN/KH switching
- Add `/styleguide` to both applications
- Verify accessibility and responsive behavior

## Phase 5: Admin frontend

- Build login and role-aware navigation
- Build dashboard, catalog CRUD/import/export, orders and shipment workflow, customers, inventory, coupons, banners, review moderation, contact inbox, settings, users/roles, and reports with CSV/PDF export
- Connect the admin app to real API endpoints

## Phase 6: User storefront

- Build home, catalog, search, product detail, cart, checkout, account, wishlist, reviews, newsletter signup, and static pages
- Add SEO, structured data, sitemap, robots configuration, currency switching, localization, and loading/error states
- Connect the storefront to real API endpoints

## Phase 7: Quality and launch

- Add Playwright coverage for critical customer and admin flows
- Run Lighthouse and accessibility audits
- Complete security review
- Write deployment, `pg_dump` backup, limited-privilege database-user, and production setup documentation
- Finalize README and CI/CD guidance
