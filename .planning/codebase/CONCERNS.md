---
last_mapped_commit: f5fe7a2aa62faf1403da442efeefc721cea43936
last_mapped_at: 2026-09-20
---
# Codebase Concerns & Technical Debt

**Analysis Date:** 2026-09-20

## High Priority Concerns

### 1. Hardcoded Cookie Value in Middleware Protection (`middleware.ts`)

- **Issue:** `middleware.ts` validates `adminToken` against a hardcoded string (`'logged_in_admin_session_key'`).
- **Impact:** Hardcoded token values bypass cryptographic session validation (`jsonwebtoken`) and present a security vulnerability for admin routes (`/admin/*`).
- **Recommendation:** Refactor `middleware.ts` to utilize standard JWT signature validation via `jose` or server helper functions in `lib/authCheck.ts`.

### 2. Lack of Automated Test Coverage

- **Issue:** No test framework (Jest/Vitest/Playwright) is installed or configured.
- **Impact:** Financial calculations (`lib/pnlEngine.ts`), invoice formatting (`lib/billingUtils.ts`), and POS stock management can only be verified manually, increasing regression risk.
- **Recommendation:** Introduce Vitest for `lib/` unit tests and setup API endpoint test suites.

## Medium Priority Concerns

### 3. Monolithic Component & Page File Sizes

- **Issue:** `app/page.tsx` is ~1,276 lines long (~70KB), bundling landing hero, benefits grid, nutritional breakdown, product showcase, and interactive order modals into a single file.
- **Impact:** Maintenance complexity, higher risk of merge conflicts, and increased bundle load.
- **Recommendation:** Extract sections into modular subcomponents inside `components/storefront/`.

### 4. Custom DNS SRV Fallback Workaround (`lib/db.ts`)

- **Issue:** `lib/db.ts` executes custom DoH (DNS-over-HTTPS) fetch queries to `dns.google` when Node DNS SRV lookups fail on Windows environments.
- **Impact:** Adds runtime dependency on external HTTPS DNS servers during cold starts.
- **Recommendation:** Document network requirements or provide a clean configuration flag for standard direct connection strings.

## Low Priority / Operational Observations

- **Build Output Cleanup:** Ensure `.next/` and temp artifacts are ignored in standard git operations.
- **Environment Secrets Hygiene:** Ensure `.env` is never committed and `.env.example` remains updated.
