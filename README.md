# Chamraeun Book Store

## Local development

Requirements: Rust 1.99+, Node.js 24 LTS, npm, and a running local PostgreSQL server with the configured database.

Create `backend/.env` from `backend/.env.example` and enter your local PostgreSQL password there. Keep `.env` files untracked.

Open three PowerShell terminals from the project root:

```powershell
# Backend API
Set-Location .\backend
cargo run
```

```powershell
# Admin frontend (http://127.0.0.1:3001)
Set-Location .\admin-frontend
npm run dev
```

```powershell
# Customer storefront (http://127.0.0.1:3000)
Set-Location .\user-frontend
npm run dev
```

The database health endpoint is `http://127.0.0.1:8000/api/v1/health`. Phase 1 does not run migrations.
