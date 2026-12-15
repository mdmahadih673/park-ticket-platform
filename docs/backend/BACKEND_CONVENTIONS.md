# Backend Conventions (TypeScript + Express 5 + MongoDB Driver 7)

> **Source of Truth:** [AGENTS.md](../../AGENTS.md), [BACKEND_ARCHITECTURE.md](./BACKEND_ARCHITECTURE.md), [DATABASE_DESIGN.md](./DATABASE_DESIGN.md)

## 1. Language, Runtime & Validation
- **Language:** TypeScript 5 (ESM `"type": "module"`) in the root `backend/` package on Node.js + Express 5 (`^5.3.0`); all backend application and entrypoint source files use `.ts`.
- **Compiler:** [backend/tsconfig.json](../../backend/tsconfig.json) enforces strict typing with NodeNext module settings; [backend/tsconfig.build.json](../../backend/tsconfig.build.json) emits production JavaScript to `backend/dist/`.
- **Environment Validation:** All backend environment variables are validated at startup via Zod in [backend/src/config/env.ts](../../backend/src/config/env.ts).
- **Input Validation:** Validate all `/api/v1/*` request params, query strings, and JSON bodies with `zod` before invoking domain services.

## 2. Database & Concurrency Rules
- **Driver:** MongoDB Node.js Driver 7 (`^7.10.0`) in [backend/src/config/db.ts](../../backend/src/config/db.ts).
- **Atomicity (`NFR-001`):**
  - Daily capacity reservations must use `session.withTransaction(...)` and atomic conditional `findOneAndUpdate` on `daily_capacity_ledgers`.
  - Gate QR validation must use `GateScanAttempt.scan_attempt_id` (`unique` index) as the sole idempotency key and atomic `findOneAndUpdate` on `tickets`.

## 3. Deployment & Verification
- **Vercel Serverless Entry:** [backend/vercel.json](../../backend/vercel.json) routes to [backend/api/index.ts](../../backend/api/index.ts), which creates the Express app using backend source files.
- **Development:** `npm run backend:dev` runs [backend/src/server.ts](../../backend/src/server.ts) with `tsx` watch mode.
- **Production Build/Start:** `npm run backend:build` compiles to `backend/dist/`; `npm run backend:start` runs `backend/dist/src/server.js`.
- **Type Check:** `npm run backend:typecheck` checks backend source without emitting files.
