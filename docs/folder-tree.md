# Planned Monorepo Folder Tree

```text
chamraeun-book-store/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── db/
│   │   │   ├── migrations/
│   │   │   └── seeders/
│   │   ├── domain/
│   │   │   ├── auth/
│   │   │   ├── books/
│   │   │   ├── catalog/
│   │   │   ├── carts/
│   │   │   ├── orders/
│   │   │   ├── payments/
│   │   │   ├── customers/
│   │   │   ├── inventory/
│   │   │   ├── marketing/
│   │   │   └── settings/
│   │   ├── http/
│   │   │   ├── middleware/
│   │   │   ├── routes/
│   │   │   └── responses/
│   │   └── main.rs
│   ├── tests/
│   │   ├── unit/
│   │   └── feature/
│   ├── .env.example
│   └── Cargo.toml
├── admin-frontend/
│   ├── assets/
│   ├── components/
│   │   └── ui/
│   ├── composables/
│   ├── layouts/
│   ├── i18n/
│   │   └── locales/
│   ├── middleware/
│   ├── pages/
│   ├── plugins/
│   ├── stores/
│   ├── types/
│   ├── tests/
│   ├── nuxt.config.ts
│   └── package.json
├── user-frontend/
│   ├── assets/
│   ├── components/
│   │   ├── ui/
│   │   └── books/
│   ├── composables/
│   ├── layouts/
│   ├── i18n/
│   │   └── locales/
│   ├── pages/
│   ├── plugins/
│   ├── stores/
│   ├── types/
│   ├── tests/
│   ├── nuxt.config.ts
│   └── package.json
├── docs/
│   ├── folder-tree.md
│   ├── er-diagram.md
│   ├── api-endpoints.md
│   ├── auth-strategy.md
│   ├── roadmap.md
│   └── openapi.yaml
├── .github/
│   ├── copilot-instructions.md
│   └── workflows/
├── .gitignore
├── design-tokens.css   # Shared Tailwind v4 theme tokens
└── README.md
```
