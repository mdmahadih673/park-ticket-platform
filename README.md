# Park Ticket & Management Platform

A single-park management and ticket booking platform for Bangladesh (`BDT` / `Asia/Dhaka`) with independent in-park business operators (`Shop Owners` and `Entertainment Center Operators`).

## Technology Stack

- **Frontend:** Next.js `16.5.1` (App Router), React 19, TypeScript 5, Tailwind CSS 4, shadcn/ui, Base UI, Lucide, ESLint 10
- **Authentication:** Better Auth `1.7.29` (Email/Password + Google OAuth) with MongoDB adapter
- **Authentication paths:** Better Auth is mounted at Express `/api/auth/*`; the browser uses `/api/backend/api/auth/*` through the Next.js `/api/backend/*` proxy. These routes are separate from custom `/api/v1/*` REST endpoints.
- **Proxy:** Next.js `/api/backend/*` proxy forwarding API requests and session cookies to Express
- **Backend:** Node.js, Express 5, TypeScript (ESM REST API)
- **Database:** MongoDB Atlas (MongoDB Node.js Driver 7)
- **Deployment:** Separate Vercel deployments (`frontend/vercel.json` for frontend, `backend/vercel.json` for backend)

## Project Documentation

Authority follows the document's purpose: product decisions in `docs/product/`; requirements in `docs/domain/REQUIREMENTS.md`; domain rules in `docs/domain/`; UI/UX in `docs/design/`; API contracts in `docs/api/`; backend implementation guidance in `docs/backend/`; and development sequence in `docs/planning/`. Summaries in other documents link to these canonical sources and do not redefine their rules. See [AGENTS.md](./AGENTS.md) for the full documentation authority policy.

- [docs/product/PRODUCT_OVERVIEW.md](./docs/product/PRODUCT_OVERVIEW.md) and [docs/product/BUSINESS_MODEL.md](./docs/product/BUSINESS_MODEL.md) — Product scope and business decisions
- [docs/domain/REQUIREMENTS.md](./docs/domain/REQUIREMENTS.md) — Canonical requirements, user stories, acceptance criteria, and unresolved decisions
- [docs/domain/](./docs/domain/) — Domain rules, lifecycle, payment constraints, and role permissions
- [docs/design/](./docs/design/) — UI/UX specification, design system, and page structure
- [docs/api/API_SPECIFICATION.md](./docs/api/API_SPECIFICATION.md) and [docs/api/openapi.yaml](./docs/api/openapi.yaml) — Versioned `/api/v1` REST contracts
- [docs/backend/BACKEND_ARCHITECTURE.md](./docs/backend/BACKEND_ARCHITECTURE.md), [docs/backend/DATABASE_DESIGN.md](./docs/backend/DATABASE_DESIGN.md), [docs/backend/AUTHENTICATION.md](./docs/backend/AUTHENTICATION.md), [docs/backend/TESTING_STRATEGY.md](./docs/backend/TESTING_STRATEGY.md), [docs/backend/MONGODB_BOOTSTRAP.md](./docs/backend/MONGODB_BOOTSTRAP.md), and [docs/backend/DEPLOYMENT.md](./docs/backend/DEPLOYMENT.md) — Backend architecture, data, auth, testing, bootstrap, and deployment guidance
- [docs/planning/](./docs/planning/) — Development sequence, implementation plan, and task breakdown

## Prerequisites

- Node.js `>= 20` (tested on `v24.x`)
- MongoDB Atlas cluster (replica set enabled for transactions)

## Setup & Local Development

### 1. Install dependencies

```bash
npm --prefix frontend install
npm --prefix backend install
```

### 2. Configure environment variables

- **Frontend (`frontend/.env`):**
  ```bash
  cp frontend/.env.example frontend/.env
  ```
- **Backend (`backend/.env`):**
  ```bash
  cp backend/.env.example backend/.env
  ```
  Set `MONGODB_URI`, `MONGODB_DB_NAME`, and `BETTER_AUTH_SECRET` (32+ chars) in `backend/.env`. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` only when enabling Google OAuth. Never expose backend secrets to the frontend or commit `.env` files.

### 3. Run development servers

- **Backend (Express 5 on port 4000):**
  ```bash
  npm run backend:dev
  ```
  Health check: `GET http://localhost:4000/api/v1/health`
- **Frontend (Next.js 16.5 on port 3000):**
  ```bash
  npm run dev
  ```
  Proxied health check: `GET http://localhost:3000/api/backend/api/v1/health`

## Useful Scripts

- `npm run dev` / `npm run build` — Run or build Next.js frontend
- `npm run typecheck` — Run TypeScript compiler check (`tsc --noEmit`)
- `npm run lint` — Run ESLint 10
- `npm run format` / `npm run format:check` — Format or check code with Prettier
- `npm run backend:dev` — Run the TypeScript Express backend with `tsx` watch mode
- `npm run backend:typecheck` / `npm run backend:check` — Type-check backend source
- `npm run backend:build` — Compile backend to `backend/dist/`
- `npm run backend:start` — Run the compiled Express server

For backend tests, MongoDB bootstrap, authentication, and separate Vercel deployment guidance, see [TESTING_STRATEGY.md](./docs/backend/TESTING_STRATEGY.md), [MONGODB_BOOTSTRAP.md](./docs/backend/MONGODB_BOOTSTRAP.md), [AUTHENTICATION.md](./docs/backend/AUTHENTICATION.md), and [DEPLOYMENT.md](./docs/backend/DEPLOYMENT.md). The test runner and bootstrap script are not implemented yet.
