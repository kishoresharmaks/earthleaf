---
last_mapped_commit: f5fe7a2aa62faf1403da442efeefc721cea43936
last_mapped_at: 2026-09-20
---
# Architecture Overview

**Analysis Date:** 2026-09-20

## System Architecture

The application is structured as a full-stack e-commerce and POS platform built on Next.js 14 using the App Router model.

```mermaid
graph TD
    Client["Browser / Client UI"]
    Middleware["middleware.ts (Route Guard & License Check)"]
    AppRouter["App Router (app/)"]
    APIRoutes["API Handlers (app/api/)"]
    AuthLayer["Auth & Licensing (lib/authCheck.ts, lib/licensing/)"]
    PnLEngine["PnL & Billing Engines (lib/pnlEngine.ts, lib/billingUtils.ts)"]
    Models["Mongoose Models (models/)"]
    MongoDB[(MongoDB Atlas)]

    Client --> Middleware
    Middleware --> AppRouter
    AppRouter --> APIRoutes
    APIRoutes --> AuthLayer
    APIRoutes --> PnLEngine
    PnLEngine --> Models
    AuthLayer --> Models
    Models --> MongoDB
```

## Core Architectural Layers

### 1. Presentation & Routing Layer (`app/`, `components/`)

- **App Router:** Route handlers defined in `app/page.tsx` (Storefront Home), `app/product/[id]`, `app/admin/dashboard`, `app/admin/billing`, etc.
- **Component Architecture:** Reusable presentation modules (`components/Footer.tsx`, `components/billing/`, `components/licensing/`).

### 2. Guard & Middleware Layer (`middleware.ts`, `lib/authCheck.ts`)

- **Route Interception:** Intercepts requests to administrative routes (`/admin/*`) and restricted API endpoints.
- **Token Verification:** Validates JWT session tokens and license state before routing to administrative dashboards or billing operations.

### 3. API Handler Layer (`app/api/`)

- **RESTful Endpoints:** Organized by resource domain:
  - `/api/auth` — Session creation, login, authentication checks.
  - `/api/products` — Catalog CRUD operations.
  - `/api/orders` — Storefront order placement and tracking.
  - `/api/pos` — Point-of-Sale document creation and inventory deduction.
  - `/api/billing` — Invoice generation, payment recording, and PnL reporting.
  - `/api/license` — Licensing status & feature flag management.

### 4. Domain & Engine Layer (`lib/`)

- **Database Connection (`lib/db.ts`):** Cached Mongoose connection handling hot reloads and serverless connection pooling.
- **PnL Engine (`lib/pnlEngine.ts`):** Calculates gross margin, net revenue, operating expenses, and profit metrics across date ranges.
- **Billing Utilities (`lib/billingUtils.ts`):** Handles invoice numbers, thermal printing formatting, tax calculations, and party balances.
- **Company Configuration (`lib/companyConfig.ts`):** Manages store details, tax rules, currency symbols, and receipt headers.

### 5. Data Model Layer (`models/`)

- Schema declarations for core entities:
  - `Product.ts`, `Category.ts`, `Banner.ts`
  - `Order.ts`, `SaleDocument.ts`, `PurchaseDocument.ts`
  - `Expense.ts`, `ExpenseCategory.ts`, `Party.ts`
  - `PaymentTransaction.ts`, `Settings.ts`, `LicenseSetting.ts`
