---
last_mapped_commit: f5fe7a2aa62faf1403da442efeefc721cea43936
last_mapped_at: 2026-09-20
---
# Technology Stack

**Analysis Date:** 2026-09-20

## Core Technologies

### Runtime & Framework

- **Framework:** Next.js `14.2.5` (App Router architecture)
- **Runtime:** Node.js (Server & Edge support via Next.js API routes)
- **Language:** TypeScript `5.5.4`
- **Package Manager:** npm / Node-based package environment

### Frontend Layer

- **UI Library:** React `18.3.1` / React DOM `18.3.1`
- **Styling:** Tailwind CSS `3.4.10`, PostCSS `8.4.41`, Autoprefixer `10.4.20`
- **Class Utilities:** `clsx` (`2.1.1`), `tailwind-merge` (`2.5.2`)
- **Icons:** `lucide-react` (`0.427.0`)

### Backend & Persistence

- **Database:** MongoDB
- **ORM / ODM:** Mongoose `8.5.3`
- **Database Connection Utility:** `lib/db.ts` (cached connection pattern for serverless/Next.js)

### Security & Authentication

- **Hashing:** `bcryptjs` (`2.4.3`)
- **Session Tokens:** `jsonwebtoken` (`9.0.2`)
- **Auth Guarding:** `middleware.ts` & `lib/authCheck.ts`

## Key Dependencies Summary

```json
{
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "clsx": "^2.1.1",
    "jsonwebtoken": "^9.0.2",
    "lucide-react": "^0.427.0",
    "mongoose": "^8.5.3",
    "next": "^14.2.5",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "tailwind-merge": "^2.5.2"
  }
}
```

## Configuration Files

- `next.config.mjs` — Next.js configuration
- `tailwind.config.ts` — Custom color tokens, font configurations, and responsive rules
- `postcss.config.mjs` — PostCSS configuration for Tailwind integration
- `tsconfig.json` — TypeScript path aliases (`@/*` pointing to `./*`) and compiler options
