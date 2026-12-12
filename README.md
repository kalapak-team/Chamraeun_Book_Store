<p align="center">
  <img src="admin-frontend/public/images/chamraeun-book-store-logo.png" alt="Chamraeun Book Store logo" width="180">
</p>

<h1 align="center">Chamraeun Book Store | ហាងលក់សៀវភៅ ចម្រើន</h1>

<p align="center">
  Khmer and English books for readers in Cambodia.<br>
  សៀវភៅខ្មែរ និងអន្តរជាតិ សម្រាប់អ្នកអាននៅកម្ពុជា។
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Nuxt-3.21.11-00DC82?logo=nuxt.js&logoColor=white" alt="Nuxt 3.21.11">
  <img src="https://img.shields.io/badge/Vue-3.5.46-4FC08D?logo=vue.js&logoColor=white" alt="Vue 3.5.46">
  <img src="https://img.shields.io/badge/TypeScript-6.0.3-3178C6?logo=typescript&logoColor=white" alt="TypeScript 6.0.3">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.3.5-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4.3.5">
  <img src="https://img.shields.io/badge/Rust-1.99%2B-000000?logo=rust&logoColor=white" alt="Rust 1.99 or later">
  <img src="https://img.shields.io/badge/PostgreSQL-configured-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL configured">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green.svg" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/status-in_development-orange" alt="Status: in development">
</p>

## Quick navigation

[Features](#features) · [Tech stack](#tech-stack) · [Screenshots](#screenshots) · [Getting started](#getting-started) · [Project structure](#project-structure) · [Roadmap](#roadmap) · [Contributing](#contributing) · [License](#license)

## About

Chamraeun Book Store is an early-stage bilingual bookstore experience for Cambodian readers and administrators. The storefront presents Khmer and English books, with customer-facing USD and KHR price formatting. Both Nuxt applications still use local mock data for screens and interactions. The Rust backend now has PostgreSQL migrations, indexed search foundations, and idempotent demo seeders, but catalog, authentication, and order APIs are not implemented yet.

### ជាភាសាខ្មែរ

Chamraeun Book Store ជាគម្រោងហាងលក់សៀវភៅអនឡាញ សម្រាប់អ្នកអាននៅកម្ពុជា។<br>
គម្រោងនេះមានចំណុចប្រទាក់ជាភាសាខ្មែរ និងភាសាអង់គ្លេស។<br>
ផ្នែកហាងបង្ហាញតម្លៃជាប្រាក់ដុល្លារអាមេរិក និងប្រាក់រៀល។<br>
ផ្ទាំងហាង និងផ្ទាំងគ្រប់គ្រងបច្ចុប្បន្នប្រើទិន្នន័យគំរូ។<br>
Backend មាន health និង version API ព្រមទាំង schema និង seed data សម្រាប់ PostgreSQL។

## Features

### Storefront

- ✅ Prototype pages for the home page, catalog, book details, categories, authors, search, deals, cart, checkout, wishlist, customer account, and information pages.
- ✅ English and Khmer translations, plus USD/KHR price formatting.
- ✅ Client-side cart interactions; the cart is stored in a browser cookie.
- 🚧 Storefront screens still use local sample data; real catalog, customer authentication, checkout, payment, and order APIs are not connected.

### Admin dashboard

- ✅ Prototype dashboard, login screen, and pages for books, authors, publishers, categories, orders, customers, coupons, banners, newsletter, reviews, settings, users, audit log, and profile.
- ✅ Role-aware navigation and mock dashboard/catalog data.
- 🚧 Admin login is a development-only demo, and admin data/CRUD operations are not backed by the API.

### Backend API

- ✅ `GET /api/v1/health` checks the PostgreSQL connection with `SELECT 1`.
- ✅ `GET /api/v1/version` reports the Laravel Rust version.
- ✅ PostgreSQL migrations include bilingual catalog fields, compatibility views, and full-text/trigram search indexes.
- ✅ `db:seed` loads the storefront catalog and admin demo content; seed account passwords must be set privately in `backend/.env`.
- 🚧 Catalog, authentication, cart, checkout, payments, orders, administration, and other business APIs remain unimplemented.

## Tech stack

| Layer | Technology | Purpose |
|---|---|---|
| Backend | Rust 1.99+, Laravel Rust 0.1.4 (locked) | Versioned JSON API foundation |
| Database | PostgreSQL, Laravel Rust `database-postgres` driver | Local relational database connection; PostgreSQL server version is not pinned |
| Storefront | Nuxt 3.21.11, Vue 3.5.46, TypeScript 6.0.3 | Bilingual storefront; Nuxt is configured for SSR |
| Admin | Nuxt 3.21.11, Vue 3.5.46, TypeScript 6.0.3 | Administration UI; Nuxt SPA mode |
| Styling | Tailwind CSS 4.3.5 and shared `design-tokens.css` | Utility styles and shared visual tokens |
| State and i18n | Pinia, `@nuxtjs/i18n` 10.7.0 | Client state and English/Khmer translations |
| Testing | Rust tests, Node.js built-in test runner, Playwright | Backend API test, storefront unit and browser tests |

Versions above are the resolved versions in the lockfiles where available. The frontend manifests use semver ranges (for example, `nuxt: ^3.21.11`); Node.js 24 is specified by the frontend CI workflows.

## Screenshots

Screenshots are not included yet. Add genuine captures at the paths below; no placeholder images are embedded.

| View | File to add | Suggested alt text |
|---|---|---|
| Storefront home | `docs/screenshots/home.png` | Chamraeun Book Store home page |
| Book detail | `docs/screenshots/book-detail.png` | Book details and purchase options |
| Cart | `docs/screenshots/cart.png` | Shopping cart with selected books |
| Customer account | `docs/screenshots/account.png` | Customer account overview |
| Admin dashboard | `docs/screenshots/admin-dashboard.png` | Bookstore administration dashboard |

## Getting started

### Prerequisites

- Git
- Rust 1.99 or later (`rust-version` in `backend/Cargo.toml`)
- Node.js 24 and npm (Node 24 is used by the frontend CI workflows)
- A local PostgreSQL server; no PostgreSQL server version is pinned in the repository

The backend uses a local PostgreSQL connection. This project does not define a PostgreSQL Docker service.

### Clone the repository

**PowerShell**

```powershell
git clone https://github.com/kalapak-team/Chamraeun_Book_Store.git
Set-Location .\Chamraeun_Book_Store
```

**Bash / zsh**

```bash
git clone https://github.com/kalapak-team/Chamraeun_Book_Store.git
cd Chamraeun_Book_Store
```

### Create the development database

Create the empty database using pgAdmin's Query Tool or `psql`:

```sql
CREATE DATABASE chamraeunbookstore_db;
```

Then copy the backend environment template and set the local database password:

```powershell
# PowerShell
Copy-Item .\backend\.env.example .\backend\.env
```

```bash
# Bash / zsh
cp backend/.env.example backend/.env
```

`backend/.env.example` uses the local database name `chamraeunbookstore_db`, host `127.0.0.1`, port `5432`, and username `postgres`. The password shown in the template is only a placeholder. Use a dedicated, limited-privilege database user in production rather than the PostgreSQL superuser.

The backend has forward-only PostgreSQL migrations and an idempotent demo seeder. Before running it, add unique values for `SEED_ADMIN_PASSWORD` and `SEED_CUSTOMER_PASSWORD` in the untracked `backend/.env`; each must be at least 12 characters. The seeder hashes both passwords with Argon2id and does not print or store plaintext. Do not run `migrate:fresh` against a database containing data.

```powershell
Set-Location .\backend
cargo run -- migrate
cargo run -- db:seed
```

Laravel Rust 0.1.4's built-in password helper supports bcrypt only. Seeded accounts use Argon2id as required; API login is not implemented in this phase and must verify Argon2id explicitly rather than calling `laravel::hash::check`.

### Environment variables

Copy `.env.example` to `.env`; keep the local `.env` file private and untracked. Empty password and optional integration values are intentionally unset in the template.

<details>
<summary>Backend environment variable reference</summary>

| Variable | Description | Example from template / safe placeholder |
|---|---|---|
| `APP_NAME` | Application display name | `Chamraeun Book Store` |
| `APP_ENV` | Environment name | `local` |
| `APP_KEY` | Application key; empty in the template | `(empty)` |
| `APP_DEBUG` | Debug mode; keep disabled in production | `true` |
| `APP_URL` | Backend base URL | `http://127.0.0.1:8000` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated exact frontend origins | `http://127.0.0.1:3000,http://127.0.0.1:3001` |
| `LOG_CHANNEL` | Logging destination | `stderr` |
| `LOG_LEVEL` | Minimum log level | `info` |
| `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` | Optional OpenTelemetry traces endpoint | `<collector OTLP endpoint>` |
| `OTEL_EXPORTER_OTLP_TRACES_HEADERS` | Optional OpenTelemetry request headers | `<collector header values>` |
| `DB_CONNECTION` | Database connection driver | `postgres` |
| `DB_HOST` | PostgreSQL host | `127.0.0.1` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_NAME` | Development database name | `chamraeunbookstore_db` |
| `DB_USERNAME` | Local database username | `postgres` |
| `DB_PASSWORD` | Local database password; replace the template placeholder | `replace_with_local_password` |
| `DATABASE_URL` | PostgreSQL connection URL assembled from the DB variables | `postgres://${DB_USERNAME}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}` |
| `SESSION_DRIVER` | Session storage driver | `database` |
| `SESSION_LIFETIME` | Session lifetime in minutes | `120` |
| `SESSION_ENCRYPT` | Whether to encrypt session data | `false` |
| `SESSION_CONNECTION` | Optional database connection for sessions | `(empty; use default)` |
| `SESSION_TABLE` | Database session table name | `sessions` |
| `REDIS_URL` | Optional Redis connection URL | `redis://127.0.0.1:6379` |
| `REDIS_DB` | Redis database index | `0` |
| `REDIS_CACHE_DB` | Redis cache database index | `1` |
| `CACHE_STORE` | Cache storage driver | `database` |
| `DB_CACHE_CONNECTION` | Optional database connection for cache | `(empty; use default)` |
| `DB_CACHE_TABLE` | Database cache table name | `cache` |
| `DB_CACHE_LOCK_CONNECTION` | Optional database connection for cache locks | `(empty; use default)` |
| `DB_CACHE_LOCK_TABLE` | Database cache-lock table name | `cache_locks` |
| `QUEUE_CONNECTION` | Queue driver | `database` |
| `DB_QUEUE_CONNECTION` | Optional database connection for jobs | `(empty; use default)` |
| `DB_QUEUE_TABLE` | Database jobs table name | `jobs` |
| `DB_QUEUE` | Queue name | `default` |
| `DB_QUEUE_FAILED_CONNECTION` | Optional database connection for failed jobs | `(empty; use default)` |
| `DB_QUEUE_FAILED_TABLE` | Failed-jobs table name | `failed_jobs` |
| `REDIS_QUEUE_CONNECTION` | Redis queue connection name | `default` |
| `REDIS_QUEUE` | Redis queue name | `default` |
| `BCRYPT_ROUNDS` | Password hashing work factor | `12` |
| `SEED_ADMIN_EMAIL` | Email for the local super-admin seed account | `admin@chamraeunbookstore.local` |
| `SEED_ADMIN_NAME` | Display name for the local super-admin seed account | `Sokha Chan` |
| `SEED_ADMIN_PASSWORD` | Required local seed password; set privately before seeding | `(empty; set a unique value)` |
| `SEED_CUSTOMER_EMAIL` | Email for the local customer seed account | `customer@chamraeunbookstore.local` |
| `SEED_CUSTOMER_NAME` | Display name for the local customer seed account | `Demo Customer` |
| `SEED_CUSTOMER_PASSWORD` | Required local seed password; set privately before seeding | `(empty; set a unique value)` |
| `BROADCAST_CONNECTION` | Event broadcasting driver | `log` |
| `REVERB_APP_ID` | Optional Reverb application ID | `(empty)` |
| `REVERB_APP_KEY` | Optional Reverb application key | `(empty)` |
| `REVERB_APP_SECRET` | Optional Reverb application secret | `(empty; do not commit a real value)` |
| `REVERB_HOST` | Reverb host | `localhost` |
| `REVERB_PORT` | Reverb port | `8080` |
| `REVERB_SCHEME` | Reverb URL scheme | `http` |
| `VITE_REVERB_APP_KEY` | Reverb key exposed to Vite | `${REVERB_APP_KEY}` |
| `VITE_REVERB_HOST` | Reverb host exposed to Vite | `${REVERB_HOST}` |
| `VITE_REVERB_PORT` | Reverb port exposed to Vite | `${REVERB_PORT}` |
| `VITE_REVERB_SCHEME` | Reverb scheme exposed to Vite | `${REVERB_SCHEME}` |
| `FILESYSTEM_DISK` | File storage disk | `local` |
| `MAIL_MAILER` | Mail transport | `log` |
| `MAIL_FROM_ADDRESS` | Default sender address | `hello@example.com` |
| `MAIL_FROM_NAME` | Default sender name | `${APP_NAME}` |
| `RESEND_API_KEY` | Optional Resend API key | `(empty; configure privately if used)` |
| `SMS_SENDER` | SMS transport | `log` |
| `SMS_FROM` | SMS sender identifier | `(empty)` |
| `TELNYX_KEY` | Optional Telnyx API key | `(empty; configure privately if used)` |
| `TELNYX_MESSAGING_PROFILE_ID` | Optional Telnyx messaging profile | `(empty)` |
| `SLACK_BOT_TOKEN` | Optional Slack bot token | `(empty; configure privately if used)` |
| `SLACK_SIGNING_SECRET` | Optional Slack signing secret | `(empty; configure privately if used)` |
| `AWS_ACCESS_KEY_ID` | Optional AWS access key ID | `(empty; configure privately if used)` |
| `AWS_SECRET_ACCESS_KEY` | Optional AWS secret access key | `(empty; configure privately if used)` |
| `AWS_DEFAULT_REGION` | AWS region | `us-east-1` |
| `AWS_BUCKET` | Optional S3 bucket name | `(empty)` |
| `AWS_USE_PATH_STYLE_ENDPOINT` | Use path-style S3 URLs | `false` |
| `SQS_PREFIX` | Optional SQS URL prefix | `(empty)` |
| `SQS_QUEUE` | SQS queue name | `default` |
| `SQS_SUFFIX` | Optional SQS URL suffix | `(empty)` |
| `INERTIA_SSR` | Inertia SSR setting in the template | `false` |

</details>

### Install frontend dependencies

Run `npm ci` in each frontend directory:

**PowerShell**

```powershell
Set-Location .\user-frontend
npm ci
Set-Location ..\admin-frontend
npm ci
Set-Location ..
```

**Bash / zsh**

```bash
(cd user-frontend && npm ci)
(cd admin-frontend && npm ci)
```

### Run the applications

Start each application in a separate terminal from the repository root.

| Application | URL |
|---|---|
| Backend API | `http://127.0.0.1:8000` |
| Storefront | `http://127.0.0.1:3000` |
| Admin dashboard | `http://127.0.0.1:3001` |

**PowerShell**

```powershell
# Terminal 1: API
Set-Location .\backend
cargo run
```

```powershell
# Terminal 2: storefront
Set-Location .\user-frontend
npm run dev
```

```powershell
# Terminal 3: admin
Set-Location .\admin-frontend
npm run dev
```

**Bash / zsh**

```bash
# Terminal 1: API
cd backend && cargo run
```

```bash
# Terminal 2: storefront
cd user-frontend && npm run dev
```

```bash
# Terminal 3: admin
cd admin-frontend && npm run dev
```

The database health check is `http://127.0.0.1:8000/api/v1/health`. It queries PostgreSQL, so it requires the local database to be running and reachable.

```powershell
# PowerShell
Invoke-RestMethod http://127.0.0.1:8000/api/v1/health
```

```bash
# Bash / zsh
curl --fail http://127.0.0.1:8000/api/v1/health
```

### Demo admin login

In the admin frontend's development mode only, the demo login is `admin@chamraeun.test` with password `Admin123!`. This is a local UI demo, not production authentication. Remove or replace it before any production deployment.

### Troubleshooting

<details>
<summary>Common local development issues</summary>

- **Port already in use:** stop the process already serving port `8000`, `3000`, or `3001`, then restart the corresponding app.
- **Database connection refused:** start the local PostgreSQL service and verify `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, and `DB_PASSWORD` in `backend/.env`.
- **Stale Nuxt cache:** stop the frontend server, remove its `.nuxt` directory, then run `npm run dev` again.

  ```powershell
  # From the affected frontend directory
  Remove-Item -Recurse -Force .nuxt
  ```

  ```bash
  # From the affected frontend directory
  rm -rf .nuxt
  ```

</details>

## Project structure

```text
.
├── backend/
│   ├── src/                 # Rust app, config, handlers, models, and routes
│   ├── database/
│   │   ├── migrations/      # PostgreSQL migrations
│   │   ├── seed_data/       # Snapshot of bilingual storefront/admin demo data
│   │   └── seeders/         # Idempotent database seeder
│   ├── tests/               # Backend API integration test
│   ├── Cargo.toml
│   └── .env.example
├── user-frontend/
│   ├── pages/               # Storefront, catalog, account, and information pages
│   ├── components/
│   ├── composables/
│   ├── stores/
│   ├── i18n/locales/        # en.json and km.json
│   └── tests/               # Unit and Playwright tests
├── admin-frontend/
│   ├── pages/               # Dashboard and administration screens
│   ├── components/
│   ├── composables/         # Includes mock admin data
│   ├── stores/
│   └── i18n/locales/        # en.json and km.json
├── docs/                    # API plan, auth strategy, ER diagram, roadmap
│   └── screenshots/         # Add real product screenshots here
├── scripts/                 # Guarded Nuxt dev/preview launcher
├── .github/workflows/       # Backend, storefront, and admin CI
├── design-tokens.css        # Shared frontend design tokens
├── LICENSE
└── README.md
```

## Scripts

Run frontend commands from the corresponding frontend directory and Cargo commands from `backend/`.

| Project | Command | Purpose |
|---|---|---|
| Storefront | `npm run dev` | Start Nuxt at `127.0.0.1:3000` |
| Storefront | `npm run build` | Create the production build |
| Storefront | `npm run lint` | Run ESLint |
| Storefront | `npm run typecheck` | Run Nuxt TypeScript checks |
| Storefront | `npm test` | Run the Node.js unit tests |
| Storefront | `npm run test:e2e` | Run Playwright end-to-end tests |
| Storefront | `npm run format:check` | Check Prettier formatting |
| Admin | `npm run dev` | Start Nuxt at `127.0.0.1:3001` |
| Admin | `npm run build` | Create the production build |
| Admin | `npm run lint` | Run ESLint |
| Admin | `npm run typecheck` | Run Nuxt TypeScript checks |
| Admin | `npm run format:check` | Check Prettier formatting |
| Backend | `cargo run` | Start the API |
| Backend | `cargo build` | Compile the backend |
| Backend | `cargo test` | Run Rust tests, including `tests/api.rs` |
| Backend | `cargo fmt --check` | Check Rust formatting |
| Backend | `cargo clippy --all-targets -- -D warnings` | Run the lint command used by backend CI |

The admin package does not currently define an npm test script. The backend CI workflow runs formatting and Clippy checks; the frontend CI workflows run typecheck, lint, formatting, and build.

## Roadmap

- ✅ Create the bilingual storefront and admin UI prototypes.
- ✅ Add USD/KHR price formatting and client-side cart interactions.
- ✅ Add the Rust API scaffold, PostgreSQL connection check, and version route.
- ✅ Add CI workflows for the backend and both Nuxt frontends.
- ✅ Add PostgreSQL migrations, search indexes, compatibility views, and idempotent bilingual demo seed data.
- 🚧 Connect catalog, search, and category browsing to a real API.
- 🚧 Implement customer/admin authentication, authorization, and account persistence.
- 🚧 Implement server-backed cart, checkout, order tracking, and inventory workflows.
- 🚧 Integrate payment providers, including KHQR / ABA PayWay; current payment-related UI is not a live gateway.
- 🚧 Connect admin CRUD, reports, uploads, and audit history to the API.
- 🚧 Complete production SEO (including structured book data, sitemap, and robots configuration).
- 🚧 Add Docker/deployment configuration and broaden automated tests.

## Internationalization

Both frontends load English (`en`) and Khmer (`km`) translations from `i18n/locales/en.json` and `i18n/locales/km.json`; English is the default and the locale strategy does not prefix routes. The storefront formats prices as USD or KHR using a frontend exchange-rate setting (currently `4100` KHR per USD); this is not yet a server-managed rate. Khmer typography uses `Kantumruy Pro` and the stylesheet rule `letter-spacing: 0` with `line-height: 1.5` or greater.

## Contributing

1. Fork the repository and create a branch such as `feat/catalog-filter` or `fix/khmer-line-height`.
2. Make a focused change and use a Conventional Commit message (for example, `feat: add catalog filters`).
3. Run the relevant frontend lint and typecheck commands, or `cargo fmt --check` and Clippy for backend changes.
4. Open a pull request describing the change and how it was verified.

## Security

- Never commit `.env` files, passwords, API keys, or production credentials. `.env` is ignored by Git; use `.env.example` only for safe placeholders.
- The example database username `postgres` is for local setup only. Use a dedicated, least-privilege database user in production.
- The admin demo credentials are not authentication and must not be used in a deployed environment.
- Report vulnerabilities through [GitHub private vulnerability reporting](https://github.com/kalapak-team/Chamraeun_Book_Store/security/advisories/new) if enabled for the repository, or contact `your-email@example.com`.

## License

This project is distributed under the MIT License. See [LICENSE](LICENSE).

## Acknowledgments / Contact

Maintained by [kalapak-team](https://github.com/kalapak-team).<br>
Repository: [github.com/kalapak-team/Chamraeun_Book_Store](https://github.com/kalapak-team/Chamraeun_Book_Store)<br>
Contact: `your-email@example.com`
