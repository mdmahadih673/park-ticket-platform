# Development Roadmap

> **Authority:** This folder is canonical for implementation sequencing and delivery planning. Product decisions and requirements remain canonical in [PRODUCT_OVERVIEW.md](../product/PRODUCT_OVERVIEW.md) and [REQUIREMENTS.md](../domain/REQUIREMENTS.md); this roadmap does not redefine them.

## Completed Foundation Phases
- **Phase 1 — Product Discovery:** Approved single-park platform scope, roles, and commercial model ([PRODUCT_OVERVIEW.md](../product/PRODUCT_OVERVIEW.md)).
- **Phase 2 — Requirements Engineering:** Approved `FR-001`–`FR-027`, `NFR-001`–`NFR-008`, `US-001`–`US-015`, `AC-001`–`AC-010`, and `UD-001`–`UD-006` ([REQUIREMENTS.md](../domain/REQUIREMENTS.md)).
- **Phase 3–6 — Architecture, UI/UX, Database & API Specs:** Completed and aligned with Next.js 16.5, React 19, TypeScript 5, Tailwind CSS 4, shadcn/ui + Base UI, Better Auth 1.7.29, Express 5, and MongoDB Atlas Driver 7.
- **Phase 7 — Project Foundation & Stack Alignment:** Repository, proxy, Vercel configs, Zod env validation, and linting/build tooling verified.

## Upcoming Implementation Phases *(Pending Explicit Approval)*
1. **Phase 8 — Auth, RBAC & Single-Park Provisioning:** Better Auth session/role wiring, `Super Admin` park provisioning, `Primary Park Manager` setup.
2. **Phase 9 — Park Operations & Operator Onboarding:** `Park Staff` management, operator registration, approval gate, and post-approval profile workspace.
3. **Phase 10 — Daily Capacity, Booking & Payment Integration:** Capacity ledger management, booking flow, and payment checkout *(blocked on `UD-001`, `UD-002`, `UD-003`)*.
4. **Phase 11 — QR Ticketing & Gate Validation:** QR issuance and `Park Staff` gate scanner with `scan_attempt_id` idempotency.
5. **Phase 12 — Verification, E2E Testing & Deployment:** Automated tests, security audit, and separate Vercel deployments.
