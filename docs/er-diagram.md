# PostgreSQL Entity Relationship Diagram

All domain identifiers exposed through the API use UUID primary keys. Association tables use composite primary keys where appropriate. Tables have `created_at` and `updated_at`; soft-deletable user-managed records (such as users, books, authors, publishers, categories, tags, coupons, and pages) also have nullable `deleted_at`. Immutable audit and financial-history records and pure association tables are not soft-deleted.

Translatable text uses JSONB locale maps with `en` and `km` keys. All monetary values are integer minor units with an adjacent ISO currency code (`CHAR(3)`); never use floating-point amounts.

```mermaid
erDiagram
    USERS ||--o| CUSTOMERS : owns
    USERS ||--o{ ROLE_USER : assigned
    ROLES ||--o{ ROLE_USER : assigned
    ROLES ||--o{ PERMISSION_ROLE : grants
    PERMISSIONS ||--o{ PERMISSION_ROLE : granted
    USERS ||--o{ API_TOKENS : authenticates
    USERS ||--o{ PASSWORD_RESET_TOKENS : resets

    CUSTOMERS ||--o{ ADDRESSES : has
    CUSTOMERS o|--o{ CARTS : owns
    CARTS ||--o{ CART_ITEMS : contains
    BOOKS ||--o{ CART_ITEMS : selected
    CUSTOMERS ||--o{ ORDERS : places
    ORDERS ||--o{ ORDER_ITEMS : contains
    BOOKS ||--o{ ORDER_ITEMS : purchased
    ORDERS ||--o{ PAYMENTS : has
    ORDERS ||--o{ SHIPMENTS : ships
    COUPONS o|--o{ ORDERS : applied

    PUBLISHERS ||--o{ BOOKS : publishes
    CATEGORIES o|--o{ CATEGORIES : parent_of
    CATEGORIES ||--o{ BOOKS : categorizes
    BOOKS ||--o{ AUTHOR_BOOK : credited
    AUTHORS ||--o{ AUTHOR_BOOK : writes
    BOOKS ||--o{ BOOK_TAG : labeled
    TAGS ||--o{ BOOK_TAG : labels
    BOOKS ||--o{ BOOK_IMAGES : has
    BOOKS ||--o{ REVIEWS : receives
    CUSTOMERS ||--o{ REVIEWS : writes
    CUSTOMERS ||--o{ WISHLISTS : saves
    BOOKS ||--o{ WISHLISTS : saved
    BOOKS ||--o{ INVENTORY_MOVEMENTS : adjusts
    USERS o|--o{ INVENTORY_MOVEMENTS : records
    CUSTOMERS ||--o{ NOTIFICATIONS : receives
    USERS o|--o{ ACTIVITY_LOGS : performs
    USERS {
        uuid id PK
        varchar email UK
        varchar password
        varchar status
        timestamptz email_verified_at
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    ROLES {
        uuid id PK
        varchar name UK
        timestamptz created_at
        timestamptz updated_at
    }
    PERMISSIONS {
        uuid id PK
        varchar name UK
        timestamptz created_at
        timestamptz updated_at
    }
    ROLE_USER {
        uuid user_id PK,FK
        uuid role_id PK,FK
        timestamptz created_at
    }
    PERMISSION_ROLE {
        uuid role_id PK,FK
        uuid permission_id PK,FK
        timestamptz created_at
    }
    API_TOKENS {
        uuid id PK
        uuid user_id FK
        varchar token_hash UK
        varchar audience
        timestamptz expires_at
        timestamptz revoked_at
        timestamptz created_at
        timestamptz last_used_at
    }
    PASSWORD_RESET_TOKENS {
        uuid user_id PK,FK
        varchar token_hash
        timestamptz expires_at
        timestamptz created_at
    }
    CUSTOMERS {
        uuid id PK
        uuid user_id FK,UK
        jsonb name
        varchar phone
        varchar status
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    ADDRESSES {
        uuid id PK
        uuid customer_id FK
        jsonb address
        boolean is_default
        timestamptz created_at
        timestamptz updated_at
    }
    PUBLISHERS {
        uuid id PK
        jsonb name
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    CATEGORIES {
        uuid id PK
        uuid parent_id FK
        jsonb name
        jsonb seo
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    AUTHORS {
        uuid id PK
        jsonb name
        jsonb bio
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    TAGS {
        uuid id PK
        jsonb name
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    BOOKS {
        uuid id PK
        uuid publisher_id FK
        uuid category_id FK
        varchar isbn UK
        jsonb title
        jsonb description
        varchar sku UK
        bigint price_minor
        char(3) price_currency
        bigint discount_minor
        integer stock
        varchar format
        varchar book_language
        date published_at
        integer page_count
        varchar status
        jsonb seo
        tsvector search_vector
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    AUTHOR_BOOK {
        uuid book_id PK,FK
        uuid author_id PK,FK
        integer sort_order
    }
    BOOK_TAG {
        uuid book_id PK,FK
        uuid tag_id PK,FK
    }
    BOOK_IMAGES {
        uuid id PK
        uuid book_id FK
        varchar url
        integer sort_order
        boolean is_primary
        timestamptz created_at
        timestamptz updated_at
    }
    CARTS {
        uuid id PK
        uuid customer_id FK
        varchar session_key UK
        timestamptz created_at
        timestamptz updated_at
    }
    CART_ITEMS {
        uuid id PK
        uuid cart_id FK
        uuid book_id FK
        integer quantity
        timestamptz created_at
        timestamptz updated_at
    }
    ORDERS {
        uuid id PK
        varchar order_number UK
        uuid customer_id FK
        uuid coupon_id FK
        varchar status
        jsonb shipping_address_snapshot
        jsonb billing_address_snapshot
        bigint subtotal_minor
        char(3) subtotal_currency
        bigint shipping_minor
        char(3) shipping_currency
        bigint discount_minor
        char(3) discount_currency
        bigint total_minor
        char(3) total_currency
        timestamptz created_at
        timestamptz updated_at
    }
    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid book_id FK
        integer quantity
        bigint unit_price_minor
        char(3) currency
        bigint line_total_minor
        timestamptz created_at
    }
    PAYMENTS {
        uuid id PK
        uuid order_id FK
        varchar provider
        varchar status
        bigint amount_minor
        char(3) currency
        jsonb provider_payload
        timestamptz created_at
        timestamptz updated_at
    }
    SHIPMENTS {
        uuid id PK
        uuid order_id FK
        varchar carrier
        varchar tracking_number
        varchar status
        timestamptz created_at
        timestamptz updated_at
    }
    COUPONS {
        uuid id PK
        varchar code UK
        varchar type
        bigint value_minor
        char(3) currency
        timestamptz starts_at
        timestamptz ends_at
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    REVIEWS {
        uuid id PK
        uuid book_id FK
        uuid customer_id FK
        integer rating
        text body
        varchar status
        timestamptz created_at
        timestamptz updated_at
    }
    WISHLISTS {
        uuid id PK
        uuid customer_id FK
        uuid book_id FK
        timestamptz created_at
    }
    INVENTORY_MOVEMENTS {
        uuid id PK
        uuid book_id FK
        uuid user_id FK
        integer quantity_delta
        varchar reason
        timestamptz created_at
    }
    BANNERS {
        uuid id PK
        jsonb content
        varchar placement
        boolean active
        timestamptz created_at
        timestamptz updated_at
    }
    PAGES {
        uuid id PK
        varchar slug UK
        jsonb title
        jsonb body
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    SETTINGS {
        uuid id PK
        varchar key UK
        jsonb value
        timestamptz created_at
        timestamptz updated_at
    }
    CONTACT_MESSAGES {
        uuid id PK
        varchar name
        varchar email
        varchar subject
        text body
        varchar status
        timestamptz created_at
        timestamptz updated_at
    }
    ACTIVITY_LOGS {
        uuid id PK
        uuid user_id FK
        varchar action
        varchar subject_type
        uuid subject_id
        jsonb changes
        timestamptz created_at
    }
    NOTIFICATIONS {
        uuid id PK
        uuid customer_id FK
        varchar channel
        jsonb payload
        timestamptz read_at
        timestamptz created_at
    }
    NEWSLETTER_SUBSCRIBERS {
        uuid id PK
        varchar email UK
        varchar status
        timestamptz subscribed_at
        timestamptz unsubscribed_at
        timestamptz created_at
        timestamptz updated_at
    }
```

## Schema and integrity notes

- JSONB locale objects use keys `en` and `km`, for example `{"en":"Title","km":"ចំណងជើង"}`.
- All persisted amount values are integer minor units. Currency columns use valid PostgreSQL `CHAR(3)` codes such as `USD` or `KHR`. Store a checkout's applied exchange rate with the order if conversion is used.
- `author_book`, `book_tag`, `role_user`, and `permission_role` are explicit join tables with foreign keys and composite uniqueness.
- Use foreign keys with intentional deletion behavior: restrict deletion of books referenced by order history; cascade only for owned dependent rows where safe; preserve order and audit history.
- Add indexes for all foreign keys, unique ISBN/SKU/email/order-number/coupon-code/slug constraints, published-book lookup, active coupon lookup, and GIN full-text search on `books.search_vector`. Build the search vector from localized title/description, author names, and ISBN.
- Apply partial unique indexes where needed, including one primary image per book and one wishlist entry per customer/book.
- API tokens contain a one-way hash, audience, expiry, and revocation state; the raw token is never persisted.
