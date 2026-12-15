# Backend & System Architecture

> **Status:** Aligned with the confirmed technology stack  
> **Sources of truth:** [DATABASE_DESIGN.md](./DATABASE_DESIGN.md), [API_SPECIFICATION.md](../api/API_SPECIFICATION.md)  
> **Scope:** One recreational park in Bangladesh (`BDT`, `Asia/Dhaka`); unresolved decisions `UD-001`–`UD-006` remain unresolved.

## 1. Confirmed architecture

The application has a Next.js frontend and a separately deployed Express REST API. The frontend sends browser API traffic through its `/api/backend/*` route handler, which forwards requests to the backend and relays response status, content type, location, and `Set-Cookie` headers. The frontend proxy URL is configured server-side; database and authentication secrets remain in the backend deployment.

| Concern | Confirmed choice |
| --- | --- |
| Frontend | Next.js `16.5.1` App Router, React 19, TypeScript 5 (`strict: true`) |
| UI | Tailwind CSS 4, shadcn/ui, Base UI (`@base-ui/react`), Lucide |
| Backend | Node.js, Express 5 (`^5.3.0`), TypeScript 5 ESM |
| Database | MongoDB Atlas, MongoDB Node.js Driver 7 (`^7.10.0`), replica set for transactions |
| Authentication | Better Auth `1.7.29`, MongoDB adapter, Email/Password and Google OAuth |
| Validation | Zod for backend environment and API input validation |
| API contract | REST API under `/api/v1`; JSON error envelope as defined in `docs/api/API_SPECIFICATION.md` |
| Proxy | Next.js `/api/backend/*` route handler forwarding to the Express deployment |
| Deployment | Independent Vercel projects: frontend (`frontend/vercel.json`) and backend (`backend/vercel.json`) |
| Locale | `Asia/Dhaka` (`UTC+6`) and `BDT` |

## 2. Request and deployment boundaries

```mermaid
flowchart LR
    Browser[Browser] --> Next[Next.js frontend]
    Next --> Proxy[/api/backend/* proxy]
    Proxy --> Express[Express 5 REST API]
    Express --> Auth[Better Auth]
    Express --> Mongo[(MongoDB Atlas)]
    Auth --> Mongo
```

- The `frontend/` Vercel project serves Next.js. Its proxy route uses the server-only `BACKEND_API_URL` setting to reach the separately deployed backend.
- The backend Vercel project routes requests to `backend/api/index.ts`. `backend/src/server.ts` is the local development entry point; the production Node.js server runs `backend/dist/src/server.js` after compilation.
- Better Auth is mounted by Express at `/api/auth/*`; application REST endpoints use `/api/v1/*`. The frontend auth client uses `/api/backend/api/auth` so auth requests and cookies pass through the same proxy.
- `MONGODB_URI`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` are backend-only. The frontend receives only the server-side backend URL needed by its proxy.
- No frontend module connects directly to MongoDB.

## 3. Backend source layout

```text
backend/
├── api/index.ts                 # Vercel TypeScript serverless entry point
├── vercel.json                  # Backend deployment routing
├── package.json                # ESM package, dependencies, scripts
├── tsconfig.json               # Strict NodeNext TypeScript settings
├── tsconfig.build.json         # Production compiler output settings
└── src/
    ├── app.ts                   # Express application, middleware, routes
    ├── server.ts                # Local Node.js server entry point
    ├── config/
    │   ├── db.ts                # MongoDB Driver client and database lifecycle
    │   └── env.ts               # Zod-validated backend configuration
    ├── lib/auth.ts              # Better Auth MongoDB configuration
    ├── middleware/errorHandler.ts
    └── modules/index.ts         # Domain module entry/placeholder
```

This layout documents the current foundation only. It does not assert that unimplemented business modules or endpoints exist.

## 4. Authentication, authorization, and errors

- Better Auth `1.7.29` is configured with the MongoDB adapter in `backend/src/lib/auth.ts` and mounted through `toNodeHandler` in `backend/src/app.ts` before `express.json()`.
- The frontend client is in `src/lib/auth-client.ts`; the request proxy is in `src/app/api/backend/[...path]/route.ts`.
- Express API authorization must enforce the role, active-user, ownership, and operator-approval rules defined by [AUTHORIZATION.md](./AUTHORIZATION.md), [ROLE_PERMISSIONS.md](../domain/ROLE_PERMISSIONS.md), and the API specification. This architecture document does not resolve undecided permissions.
- Backend environment values are parsed with Zod in `backend/src/config/env.ts`. API input validation is also required by backend conventions.
- API errors use `{ "error": { "code": "...", "message": "...", "details"?: ... } }`, implemented in `backend/src/middleware/errorHandler.ts` and specified in the API contract.

## 5. Data access and concurrency

MongoDB collections, document fields, indexes, validation, and references are specified in [DATABASE_DESIGN.md](./DATABASE_DESIGN.md). Backend data access uses MongoDB Node.js Driver 7; there is no SQL database or ORM in the confirmed architecture.

- Capacity reservation and ticket redemption must use atomic conditional MongoDB updates and/or multi-document transactions as specified in the database design.
- Gate scan idempotency uses `GateScanAttempt.scan_attempt_id` as the sole idempotency key.
- Payment, group ticket, fee, and permission behaviors remain bounded by the existing `UD-001`–`UD-006` decisions. This document does not select a payment provider or expand the MVP.

## 6. Deployment configuration

- **Frontend:** `frontend/vercel.json` selects the Next.js framework. Set `BACKEND_API_URL` as a server-only frontend deployment environment variable to the backend deployment origin.
- **Backend:** `backend/vercel.json` rewrites requests to the Vercel function at `backend/api/index.ts`. Configure backend runtime variables there, including MongoDB and Better Auth secrets.
- **Local backend:** `npm run backend:dev` runs `tsx watch src/server.ts`; `npm run backend:build` compiles source into `backend/dist/`; `npm run backend:start` starts `backend/dist/src/server.js`.
- Backend type checking uses `backend/tsconfig.json`; production compilation uses `backend/tsconfig.build.json`.

