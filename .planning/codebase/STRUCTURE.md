---
last_mapped_commit: f5fe7a2aa62faf1403da442efeefc721cea43936
last_mapped_at: 2026-09-20
---
# Directory Structure

**Analysis Date:** 2026-09-20

## High-Level Repository Layout

```text
earthleaforganics/
├── app/                  # Next.js App Router (pages and API routes)
│   ├── admin/            # Administrative interface (Dashboard, Billing, Login)
│   │   ├── billing/      # Invoice, POS, Expenses, & Reports admin area
│   │   ├── dashboard/    # Main admin dashboard & inventory management
│   │   └── login/        # Admin authentication page
│   ├── api/              # Backend API Route Handlers
│   │   ├── auth/         # Login & authentication endpoints
│   │   ├── banners/      # Promotional banners API
│   │   ├── billing/      # Financial & PnL endpoints
│   │   ├── categories/   # Product category endpoints
│   │   ├── health/       # Healthcheck API
│   │   ├── license/      # License validation & renewal API
│   │   ├── orders/       # Customer orders API
│   │   ├── pos/          # Point of Sale transaction API
│   │   ├── products/     # Product catalog CRUD API
│   │   ├── seed/         # Database seeding script endpoint
│   │   └── settings/     # Store config settings API
│   ├── product/          # Storefront single product detail page ([id])
│   ├── products/         # Storefront product catalog browsing page
│   ├── globals.css       # Global CSS styles & Tailwind directives
│   ├── layout.tsx        # Root HTML layout with providers & fonts
│   └── page.tsx          # Storefront homepage (Nutritional & E-commerce Showcase)
├── components/           # UI Components
│   ├── billing/          # Billing, Expenses, Parties, Purchase, Reports, Sales UI
│   ├── licensing/        # License status modal & lock screen components
│   ├── Footer.tsx        # Global storefront footer
│   └── PostHogInit.tsx   # PostHog client analytics initialization component
├── lib/                  # Helper modules & domain engines
│   ├── authCheck.ts      # Authentication guard helpers
│   ├── billingUtils.ts   # Invoice & thermal printing calculation utilities
│   ├── companyConfig.ts  # Branding & store configuration constants
│   ├── db.ts             # Mongoose connection manager
│   ├── licensing/        # Local license decoding & verification logic
│   ├── pnlEngine.ts      # Financial PnL calculation engine
│   └── posthog-server.ts # Server-side analytics helper
├── models/               # Mongoose Data Schema Definitions
│   ├── Banner.ts         # Homepage banners schema
│   ├── Category.ts       # Product category schema
│   ├── Expense.ts        # Operating expenses schema
│   ├── ExpenseCategory.ts# Expense categorization schema
│   ├── LicenseSetting.ts # License key & activation schema
│   ├── Order.ts          # E-commerce customer orders schema
│   ├── Party.ts          # Customer/Vendor party ledger schema
│   ├── PaymentTransaction.ts # Payments & transactions schema
│   ├── Product.ts        # Product catalog schema
│   ├── PurchaseDocument.ts# Stock purchase invoice schema
│   ├── SaleDocument.ts   # POS/Sale invoice schema
│   └── Settings.ts       # Store metadata schema
├── public/               # Static public assets (images, icons)
├── .env.example          # Environment variable template
├── middleware.ts         # Next.js route protection middleware
├── tailwind.config.ts    # Tailwind CSS configuration
└── tsconfig.json         # TypeScript configuration & path aliases
```

## Key File Locations & Naming Conventions

- **Pages:** `app/**/page.tsx`
- **API Routes:** `app/api/**/route.ts`
- **Models:** `models/*.ts` (PascalCase schema exports, e.g. `Product.ts`)
- **Domain Utilities:** `lib/*.ts` (camelCase naming, e.g. `pnlEngine.ts`)
- **React Components:** `components/**/*.tsx` (PascalCase component filenames)
