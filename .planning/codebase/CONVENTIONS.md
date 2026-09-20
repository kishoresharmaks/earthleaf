---
last_mapped_commit: f5fe7a2aa62faf1403da442efeefc721cea43936
last_mapped_at: 2026-09-20
---
# Coding Conventions

**Analysis Date:** 2026-09-20

## Language & File Conventions

- **TypeScript:** Strict type checks (`tsconfig.json`).
- **File Naming:**
  - React Components: PascalCase (`Footer.tsx`, `PostHogInit.tsx`)
  - Next.js Pages & Layouts: lowercase standard names (`page.tsx`, `layout.tsx`, `route.ts`, `middleware.ts`)
  - Database Models: PascalCase schema definitions (`Product.ts`, `SaleDocument.ts`)
  - Utilities & Helpers: camelCase (`db.ts`, `authCheck.ts`, `pnlEngine.ts`, `billingUtils.ts`)

## Component Architecture Patterns

- **Tailwind CSS Utility First:** Styling relies heavily on Tailwind utility classes with organic green/emerald design language (`#064E3B`, `#059669`, `#10B981`, `#F4FBF7`).
- **Icon Usage:** Icons sourced consistently from `lucide-react`.
- **Client vs. Server Components:** Interactive forms, stateful calculators, and modal dialogs carry `'use client'` at the top of the file; static storefront views and data-fetching layouts default to Server Components.

## Error Handling & Reliability

- **Database Connection Safety:**
  - Connection pooling with global caching in `lib/db.ts` to prevent Mongoose connection exhaustion during Next.js hot-reloads and serverless invocation.
  - Failover mechanism: DNS-over-HTTPS (DoH) fallback for SRV resolution issues on Windows environments, with secondary fallback to local MongoDB instance (`mongodb://127.0.0.1:27017/Earth Leaf`).
- **API Response Formatting:**
  - Consistent JSON payloads returned via `NextResponse.json({ success: boolean, data?: any, error?: string })`.

## State & Data Flow

- **Client State:** React state hooks (`useState`, `useEffect`, `useContext`) for interactive POS cart management, search filtering, and financial reporting modal popups.
- **Server State & Persistence:** Mongoose ORM models wrapping MongoDB collections.
