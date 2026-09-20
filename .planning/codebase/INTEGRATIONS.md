---
last_mapped_commit: f5fe7a2aa62faf1403da442efeefc721cea43936
last_mapped_at: 2026-09-20
---
# External Integrations

**Analysis Date:** 2026-09-20

## Database Services

- **MongoDB Atlas:** Primary data persistence engine for products, categories, orders, sales, expenses, and system settings.
  - Connection Config: `MONGODB_URI`, `MONGODB_LICENSE_URI`
  - Implementation File: `lib/db.ts`

## Payment & Billing Integrations

- **UPI & Intent Payments:** Direct UPI payment intent links and dynamic QR code generation for checkout.
  - Configuration: `NEXT_PUBLIC_MERCHANT_UPI_ID`, `MANUAL_UPI_ID`, `MANUAL_UPI_QR_URL`
  - Service Provider: `api.qrserver.com` for dynamic QR rendering
- **Razorpay Integration:** Gateway credentials configured for automated client subscription renewals and online payments.
  - Configuration: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`

## Licensing & SaaS Subscription System

- **License Verification:** Remote/local licensing validation layer controlling feature availability and tenant access.
  - Implementation: `lib/licensing/`, `models/LicenseSetting.ts`, `app/api/license/`
  - Configuration: `LICENSE_KEY`, `LICENSE_MASTER_SECRET`

## Telemetry & Analytics

- **PostHog:** Analytics integration for tracking frontend user interactions and backend API usage.
  - Frontend Init: `components/PostHogInit.tsx`
  - Server Utility: `lib/posthog-server.ts`

## Environment Dependencies Summary

| Integration | Config Var | Purpose |
| :--- | :--- | :--- |
| MongoDB Atlas | `MONGODB_URI` | Main database storage |
| MongoDB License DB | `MONGODB_LICENSE_URI` | Distributed license state |
| UPI Merchant | `NEXT_PUBLIC_MERCHANT_UPI_ID` | Direct customer payment processing |
| Razorpay Gateway | `RAZORPAY_KEY_ID` | Merchant & client subscription payments |
| SaaS Licensing | `LICENSE_KEY` | Application feature lock / tenant activation |
