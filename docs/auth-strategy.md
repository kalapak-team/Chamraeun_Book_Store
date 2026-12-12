# Authentication and Authorization Strategy

## Decision

Use **opaque, database-backed API tokens carried in Secure, HttpOnly cookies**, with a custom Laravel Rust `RequestGuard` for the stateless JSON API. Issue distinct customer and admin tokens, stored only as hashes, with separate cookie names, audiences, expiry policies, and server-side authorization checks.

The Nuxt applications have separate login screens and call the matching customer or admin login endpoint. A customer token is never accepted by an admin route, and an admin token is never accepted by a customer route. Admin access also requires an admin role; possessing an admin-audience token alone does not grant authorization. Users may have multiple roles, but each login context remains distinct.

Phase 1 configures exact CORS origins through `CORS_ALLOWED_ORIGINS` and keeps credentialed CORS disabled. Enable credentials only when cookie authentication and its CSRF checks are implemented.

## Verified Laravel Rust capabilities

The official Laravel Rust 0.x documentation confirms:

- The built-in session guard is for `web` routes; `api` routes are stateless by default.
- An application registers one built-in session guard for one user type. Roles can be stored on that `User` and enforced with policies.
- Stateless API authentication is supported through a custom `RequestGuard`, which inspects each request and returns an authenticated user. The official example uses a bearer token and recommends storing a token hash rather than plaintext.
- Cookie attributes, including `HttpOnly`, `Secure`, and `SameSite`, are configurable.
- CSRF middleware is included in the `web` group; it does not automatically protect the stateless `api` group.
- Password hashing, password resets, email verification, login throttling, and policy-based authorization are documented framework capabilities.

Laravel Rust does **not** document a ready-made Sanctum-style API token issuance/revocation system. Token creation, hashing, audience checks, expiry, revocation, cookie handling, and CSRF protection for cookie-authenticated API mutations must therefore be implemented and tested by this application. Do not copy PHP Laravel Sanctum APIs.

The current backend foundation only creates the token and refresh-token storage tables; it does not issue tokens or expose login routes. Laravel Rust 0.1.4's documented password helper is bcrypt-only. Phase 1 seeds operator-provided demo passwords with Argon2id, so a later login implementation must verify Argon2id directly and must not use `laravel::hash::check` for those rows.

## Browser and deployment model

Deploy the two Nuxt apps and API on the same site, preferably as sibling subdomains, or expose the API through a same-origin reverse proxy. Configure exact allowed frontend origins in CORS, with credentials enabled only for those origins. Use host-only cookies where feasible; if the API requires a parent-domain cookie, scope it to the narrowest suitable domain.

For local development on `localhost`, use distinct cookie names and do not set a cookie domain. When the frontend and API are on different sites, prefer a same-origin proxy rather than relying on third-party cookies.

The API guard reads the appropriate cookie and validates its hash, audience, expiry, and revocation state. Because API routes are stateless, implement a CSRF check for cookie-authenticated unsafe methods (for example, a session-bound CSRF token plus Origin validation). CORS is not a replacement for CSRF protection. Exempt provider webhooks only when their signatures are verified.

## Token lifecycle

- Generate high-entropy opaque tokens; persist only a cryptographic hash.
- Use separate `customer` and `admin` audiences and cookie names: `chamraeun_customer` and `chamraeun_admin`.
- Local HTTP development: `HttpOnly=true`, `Secure=false`, `SameSite=Lax`, with no `Domain` attribute.
- Production HTTPS on the same site: `HttpOnly=true`, `Secure=true`, `SameSite=Lax`; configure a narrowly scoped `Domain` only when the API must receive cookies issued for the frontend subdomains.
- Use shorter expiry for admin credentials; rotate on login and revoke on logout, password reset, account disablement, or role removal.
- Never return tokens in JSON, write them to logs, or store them in browser local/session storage.
- Apply login throttling and generic credential failure messages.

## Nuxt SSR cookie forwarding

The storefront's authenticated server-side requests must explicitly forward the incoming request's authentication cookies to the API. In `user-frontend`, use Nuxt's request-aware fetch (`useRequestFetch()` for composables or the equivalent request event fetch in server routes) for SSR API calls; do not assume a plain `$fetch` forwards browser cookies. Forward only the expected auth cookie(s) and required CSRF header, and do not forward arbitrary incoming headers. Browser-side API calls use credentials with the exact configured API origin. Public SEO pages may be fetched without authentication; personalized account content must be rendered per request and must not enter shared route caches.

## Roles and authorization

- `super_admin`: system users, roles, permissions, and all settings
- `admin`: operational administration and audit access
- `staff`: catalog, orders, inventory, marketing, customers, and reports
- `customer`: own profile, addresses, cart, checkout, orders, wishlist, and reviews

Use policies for resource ownership and actions, plus role checks for areas. Frontend route guards improve UX but are not security boundaries. Every protected endpoint must enforce authorization server-side.

## Official references

- [Laravel Rust Authentication (0.x)](https://laravel.com/rust/docs/0.x/authentication.md)
- [Laravel Rust Sessions (0.x)](https://laravel.com/rust/docs/0.x/session.md)
- [Laravel Rust Cookies (0.x)](https://laravel.com/rust/docs/0.x/cookies.md)
- [Laravel Rust CSRF Protection (0.x)](https://laravel.com/rust/docs/0.x/csrf.md)
- [Laravel Rust Authorization (0.x)](https://laravel.com/rust/docs/0.x/authorization.md)
