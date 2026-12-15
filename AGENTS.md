# AGENTS.md — Park Ticket & Management Platform

## 1. Documentation Authority & Source of Truth

Use these canonical locations when adding or changing requirements. When documents overlap, preserve authority in this order: product decisions in `docs/product/`; functional/non-functional requirements in `docs/domain/REQUIREMENTS.md`; detailed domain rules and permissions in `docs/domain/`; UI/UX in `docs/design/`; REST contracts in `docs/api/`; backend implementation/configuration in `docs/backend/`; and development sequence in `docs/planning/`. The specific canonical document for a fact owns its normative wording. Other documents may summarize it for context, but must link to the canonical source and must not create a competing rule. In particular, API and database documents describe contracts/data structures and do not decide unresolved product behavior.

Always consult the relevant documentation folder inside `docs/` before making changes:

| Task Area                          | Folder           | Consult These Documents                                                                                                                                                                                                                                                                                                                                        |
| :--------------------------------- | :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Product Scope & Business Model** | `docs/product/`  | [PRODUCT_OVERVIEW.md](./docs/product/PRODUCT_OVERVIEW.md), [BUSINESS_MODEL.md](./docs/product/BUSINESS_MODEL.md)                                                                                                                                                                                                                                               |
| **Domain, Rules & Permissions**    | `docs/domain/`   | [REQUIREMENTS.md](./docs/domain/REQUIREMENTS.md), [DOMAIN_RULES.md](./docs/domain/DOMAIN_RULES.md), [BUSINESS_RULES.md](./docs/domain/BUSINESS_RULES.md), [BOOKING_LIFECYCLE.md](./docs/domain/BOOKING_LIFECYCLE.md), [PAYMENT_RULES.md](./docs/domain/PAYMENT_RULES.md), [ROLE_PERMISSIONS.md](./docs/domain/ROLE_PERMISSIONS.md)                             |
| **UI, UX & Page Design**           | `docs/design/`   | [UI_UX_SPECIFICATION.md](./docs/design/UI_UX_SPECIFICATION.md), [DESIGN_SYSTEM.md](./docs/design/DESIGN_SYSTEM.md), [PAGE_STRUCTURE.md](./docs/design/PAGE_STRUCTURE.md)                                                                                                                                                                                       |
| **REST API & Contracts**           | `docs/api/`      | [API_SPECIFICATION.md](./docs/api/API_SPECIFICATION.md), [openapi.yaml](./docs/api/openapi.yaml)                                                                                                                                                                                                                                                               |
| **Backend, DB, Auth & Errors**     | `docs/backend/`  | [BACKEND_ARCHITECTURE.md](./docs/backend/BACKEND_ARCHITECTURE.md), [DATABASE_DESIGN.md](./docs/backend/DATABASE_DESIGN.md), [AUTHENTICATION.md](./docs/backend/AUTHENTICATION.md), [AUTHORIZATION.md](./docs/backend/AUTHORIZATION.md), [ERROR_HANDLING.md](./docs/backend/ERROR_HANDLING.md), [BACKEND_CONVENTIONS.md](./docs/backend/BACKEND_CONVENTIONS.md) |
| **Roadmap & Implementation**       | `docs/planning/` | [DEVELOPMENT_ROADMAP.md](./docs/planning/DEVELOPMENT_ROADMAP.md), [IMPLEMENTATION_PLAN.md](./docs/planning/IMPLEMENTATION_PLAN.md), [TASK_BREAKDOWN.md](./docs/planning/TASK_BREAKDOWN.md)                                                                                                                                                                     |

Backend operations documentation is in `docs/backend/`: [TESTING_STRATEGY.md](./docs/backend/TESTING_STRATEGY.md), [MONGODB_BOOTSTRAP.md](./docs/backend/MONGODB_BOOTSTRAP.md), and [DEPLOYMENT.md](./docs/backend/DEPLOYMENT.md). These explain implementation and release procedures; they do not change product requirements.

**Strict Documentation Boundaries:**

- All backend-specific documentation (architecture, MongoDB/database design, Better Auth, authentication, authorization, RBAC, middleware, validation, error handling, API integration, environment configuration, and backend conventions) must live **only** inside `docs/backend/`.
- Keep API contracts and `openapi.yaml` inside `docs/api/` without backend implementation details.
- Keep actual backend source code inside root `backend/` (never inside `docs/backend/`).
- Never invent unresolved business decisions (`UD-001`–`UD-006`) or expand MVP scope without explicit stakeholder approval.

## 2. Final Technology Stack & Architecture Constraints

- **Single-Park Scope:** Single recreational park platform in Bangladesh (`BDT` currency, `Asia/Dhaka` `UTC+6` timezone, English primary UI). Do not introduce multi-park marketplace features.
- **Confirmed Stack:**
  - **Frontend (`frontend/`):** Next.js `16.5.1` (App Router), React 19, TypeScript 5 (`strict: true`), Tailwind CSS 4, shadcn/ui, Base UI (`@base-ui/react`), Lucide (`lucide-react`), ESLint 10.
  - **Authentication Paths:** Better Auth mounts internally at Express `/api/auth/*`; the frontend client uses `/api/backend/api/auth`, forwarded by the Next.js `/api/backend/*` proxy (`frontend/src/app/api/backend/[...path]/route.ts`). These are separate from custom `/api/v1/*` API contracts.
  - **Proxy:** Next.js `/api/backend/*` route handler (`frontend/src/app/api/backend/[...path]/route.ts`) forwarding API requests and `Set-Cookie` headers to Express.
  - **Authentication:** Better Auth `1.7.29` (Email/Password + Google OAuth) with MongoDB adapter (`backend/src/lib/auth.ts`) and client (`frontend/src/lib/auth-client.ts`).
  - **Backend (`backend/`):** Separate Node.js + Express 5 (`^5.3.0`) REST API in TypeScript (ESM).
  - **Database:** MongoDB Atlas using MongoDB Node.js Driver 7 (`^7.10.0`).
  - **Backend Entrypoints:** Vercel uses `backend/api/index.ts`; local development uses `tsx watch backend/src/server.ts`; production Node.js uses compiled `backend/dist/src/server.js`.
  - **Deployment:** Separate Vercel deployments for frontend (`frontend/vercel.json`) and backend (`backend/vercel.json`).
- **Security & Secret Boundaries:**
  - Never expose `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, or `MONGODB_URI` to the frontend.
  - Enforce server-side RBAC (`PERM-001`–`PERM-010`) and ownership/approval checks (`APPROVED` operator gate, active `PARK_STAFF` check, Customer booking ownership).
  - Never commit secrets or real `.env` files.
- **Concurrency & Idempotency:**
  - Daily capacity reservations and QR ticket redemptions must use atomic MongoDB conditional updates (`findOneAndUpdate`) and/or MongoDB multi-document transactions.
  - Gate QR validation must use `GateScanAttempt.scan_attempt_id` as the sole idempotency key.

## 3. Coding Conventions

- Frontend and backend use TypeScript strict mode (`strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`); backend compiles with TypeScript `NodeNext` module settings and emits to `backend/dist/`.
- Validate all API inputs and environment variables with `zod`.
- Use the uniform API error envelope (`backend/src/middleware/errorHandler.ts`) mounted by `backend/src/app.ts`, matching `docs/api/API_SPECIFICATION.md`.
- Backend commands: `npm run backend:dev`, `npm run backend:typecheck`, and `npm run backend:build`; `npm run backend:start` runs compiled output.
- Verify `npm run typecheck`, `npm run backend:typecheck`, `npm run lint`, `npm run backend:build`, and `npm run build` before reporting completion.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
