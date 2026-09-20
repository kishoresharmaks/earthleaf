---
last_mapped_commit: f5fe7a2aa62faf1403da442efeefc721cea43936
last_mapped_at: 2026-09-20
---
# Testing Practices

**Analysis Date:** 2026-09-20

## Current Test Infrastructure

### Automated Testing Frameworks

- **Unit / Integration Tests:** No automated test runner (such as Jest, Vitest, or Playwright) is currently configured in `package.json`.
- **Linter:** Next.js default linter (`next lint` / ESLint integration).

### Verification Strategies

1. **Type Checking:** TypeScript strict compiler verification (`npx tsc --noEmit` / Next.js build step).
2. **Build Validation:** Production bundle compilation via `npm run build` (`next build`).
3. **API & Route Health Check:** Dedicated healthcheck route at `/api/health` to verify server state and database connectivity.
4. **Interactive Verification:** Manual end-to-end user journey testing across storefront, POS checkout, invoice printing, and admin dashboard workflows.

## Recommended Testing Expansion

- **Unit Testing:** Integrate Vitest / Jest for business logic in `lib/pnlEngine.ts`, `lib/billingUtils.ts`, and `lib/licensing/`.
- **API Integration Tests:** Automated route testing for `/api/products`, `/api/orders`, `/api/pos`, and `/api/billing`.
- **E2E Testing:** Playwright or Cypress tests for critical paths (Storefront -> Cart -> Checkout -> Admin POS).
