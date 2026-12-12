# API Endpoint Plan

Every endpoint is under `/api/v1`. Admin routes are grouped under `/api/v1/admin`; customer routes are grouped under `/api/v1/customer`. The API uses the uniform JSON envelope below, except successful file downloads and provider webhook acknowledgements:

```json
{
  "success": true,
  "message": "Human-readable summary",
  "data": {},
  "meta": {},
  "errors": []
}
```

List endpoints will use `page` (default `1`) and `per_page` (default `20`, maximum `100`) with applicable filters and search. Validation errors preserve field-keyed details in `errors`; application errors use an empty error list. Both retain the same envelope and use the HTTP status code:

```json
{
  "success": false,
  "message": "The given data was invalid.",
  "data": null,
  "meta": {},
  "errors": {
    "email": ["This email address is invalid."]
  }
}
```

The current backend phase provides the shared pagination validator and renders this envelope for application and input-validation errors. Catalog and authentication endpoints remain planned, not implemented.

| Area | Method | Endpoint | Authorization |
|---|---|---|---|
| Health | GET | `/api/v1/health` | Public; reports database connectivity without exposing credentials |
| CSRF | GET | `/api/v1/auth/csrf` | Issues a CSRF token for the current browser context |
| Customer auth | POST | `/api/v1/auth/customer/register` | Public |
| Customer auth | POST | `/api/v1/auth/customer/login` | Public; issues customer-audience cookie |
| Customer auth | POST | `/api/v1/auth/customer/logout` | Customer token; revokes it |
| Customer auth | POST | `/api/v1/auth/customer/email/verify` | Public with signed verification token |
| Customer auth | POST | `/api/v1/auth/customer/email/resend` | Customer token |
| Customer auth | POST | `/api/v1/auth/customer/password/forgot` | Public |
| Customer auth | POST | `/api/v1/auth/customer/password/reset` | Public with reset token |
| Customer auth | GET | `/api/v1/customer/me` | Customer token |
| Admin auth | POST | `/api/v1/auth/admin/login` | Public; requires admin-capable account and issues admin-audience cookie |
| Admin auth | POST | `/api/v1/auth/admin/logout` | Admin token; revokes it |
| Admin auth | GET | `/api/v1/admin/me` | Admin token and role |
| Profile | GET/PATCH | `/api/v1/customer/profile` | Customer |
| Addresses | GET/POST | `/api/v1/customer/addresses` | Customer |
| Addresses | GET/PATCH/DELETE | `/api/v1/customer/addresses/{id}` | Address owner |
| Books | GET | `/api/v1/books` | Public; filters include category, author, publisher, language, price, rating, availability, and format |
| Books | GET | `/api/v1/books/{id}` | Public |
| Books | GET | `/api/v1/books/{id}/related` | Public |
| Books | POST/PATCH/DELETE | `/api/v1/admin/books`, `/api/v1/admin/books/{id}` | Staff+ |
| Books | POST | `/api/v1/admin/books/import` | Staff+ |
| Books | GET | `/api/v1/admin/books/export` | Staff+; CSV/Excel |
| Book images | POST/DELETE | `/api/v1/admin/books/{id}/images`, `/api/v1/admin/books/{id}/images/{imageId}` | Staff+ |
| Categories | GET | `/api/v1/categories` | Public |
| Categories | GET | `/api/v1/categories/{id}` | Public |
| Categories | CRUD | `/api/v1/admin/categories` | Staff+ |
| Authors | GET | `/api/v1/authors` | Public |
| Authors | CRUD | `/api/v1/admin/authors` | Staff+ |
| Publishers | GET | `/api/v1/publishers` | Public |
| Publishers | CRUD | `/api/v1/admin/publishers` | Staff+ |
| Tags | GET | `/api/v1/tags` | Public |
| Tags | CRUD | `/api/v1/admin/tags` | Staff+ |
| Search | GET | `/api/v1/search` | Public; title, author, and ISBN full-text search |
| Search | GET | `/api/v1/search/suggestions` | Public |
| Storefront content | GET | `/api/v1/storefront/home` | Public; featured, new arrivals, best sellers, categories, and promotions |
| Cart | GET/POST | `/api/v1/cart`, `/api/v1/cart/items` | Guest or customer; guest cart uses a secure session identifier |
| Cart items | PATCH/DELETE | `/api/v1/cart/items/{id}` | Cart owner |
| Cart | POST | `/api/v1/cart/merge` | Customer |
| Checkout | GET/POST | `/api/v1/checkout/shipping-options` | Guest or customer |
| Checkout | POST | `/api/v1/checkout/quote` | Guest or customer |
| Checkout | POST | `/api/v1/checkout/orders` | Guest or customer |
| Orders | GET | `/api/v1/customer/orders` | Customer |
| Orders | GET | `/api/v1/customer/orders/{id}` | Order owner |
| Orders | GET/PATCH | `/api/v1/admin/orders`, `/api/v1/admin/orders/{id}` | Staff+ |
| Orders | POST | `/api/v1/admin/orders/{id}/status` | Staff+; validated status workflow |
| Orders | GET | `/api/v1/admin/orders/{id}/invoice` | Staff+; PDF |
| Shipments | POST/PATCH | `/api/v1/admin/orders/{id}/shipment` | Staff+ |
| Shipments | GET | `/api/v1/customer/orders/{id}/tracking` | Order owner |
| Shipments | GET | `/api/v1/admin/orders/{id}/shipping-label` | Staff+; printable label |
| Payments | GET | `/api/v1/payment-methods` | Public; enabled methods only |
| Payments | POST | `/api/v1/payments/{orderId}/initialize` | Order owner |
| Payments | POST | `/api/v1/payments/{provider}/webhook` | Public endpoint; provider signature required |
| Wishlists | GET | `/api/v1/customer/wishlist` | Customer |
| Wishlists | POST/DELETE | `/api/v1/customer/wishlist/{bookId}` | Customer |
| Reviews | GET | `/api/v1/books/{id}/reviews` | Public |
| Reviews | POST | `/api/v1/customer/books/{id}/reviews` | Customer |
| Reviews | GET/PATCH/DELETE | `/api/v1/admin/reviews`, `/api/v1/admin/reviews/{id}` | Staff+ |
| Coupons | POST | `/api/v1/coupons/validate` | Public |
| Coupons | CRUD | `/api/v1/admin/coupons` | Staff+ |
| Banners | GET | `/api/v1/banners` | Public |
| Banners | CRUD | `/api/v1/admin/banners` | Staff+ |
| Pages | GET | `/api/v1/pages/{slug}` | Public |
| Pages | CRUD | `/api/v1/admin/pages` | Staff+ |
| Settings | GET | `/api/v1/settings/public` | Public; safe store, currency, locale, and SEO settings |
| Settings | GET/PATCH | `/api/v1/admin/settings` | Admin+; includes exchange rate, shipping zones/fees, payment methods, email templates, and SEO defaults |
| Inventory | GET/PATCH | `/api/v1/admin/inventory`, `/api/v1/admin/inventory/{bookId}` | Staff+ |
| Inventory | GET | `/api/v1/admin/inventory/movements` | Staff+ |
| Contact | POST | `/api/v1/contact` | Public; rate-limited |
| Contact | GET/PATCH/DELETE | `/api/v1/admin/contact-messages`, `/api/v1/admin/contact-messages/{id}` | Staff+ |
| Newsletter | POST | `/api/v1/newsletter/subscriptions` | Public; rate-limited |
| Customers | GET | `/api/v1/admin/customers` | Staff+ |
| Customers | GET/PATCH | `/api/v1/admin/customers/{id}` | Staff+ |
| Customers | POST | `/api/v1/admin/customers/{id}/block`, `/api/v1/admin/customers/{id}/unblock` | Staff+ |
| Users | CRUD | `/api/v1/admin/users`, `/api/v1/admin/users/{id}` | Super admin |
| Roles | CRUD | `/api/v1/admin/roles`, `/api/v1/admin/roles/{id}` | Super admin |
| Permissions | GET | `/api/v1/admin/permissions` | Super admin |
| Dashboard | GET | `/api/v1/admin/dashboard` | Staff+; KPIs, chart series, top books, recent orders |
| Reports | GET | `/api/v1/admin/reports/sales`, `/api/v1/admin/reports/bestsellers`, `/api/v1/admin/reports/stock`, `/api/v1/admin/reports/customers` | Staff+ |
| Reports | GET | `/api/v1/admin/reports/{report}/export?format=csv\|pdf` | Staff+ |
| Audit | GET | `/api/v1/admin/activity-logs` | Admin+ |
