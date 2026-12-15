# Implementation Plan (High-Level)

> **Authority:** This folder is canonical for implementation sequencing and delivery planning. API contracts, data design, requirements, and product decisions remain governed by their respective canonical documents; this plan sequences work against them without redefining them.

## Execution Strategy
Each phase is delivered in small, reviewable vertical slices (backend module + `/api/v1` route + Zod validation + frontend page/component) verified with `npm run typecheck`, `npm run backend:typecheck`, `npm run lint`, `npm run backend:build`, and `npm run build`.

## Dependency Order
1. **Database Setup:** Initialize database collections, indexes, and validators per [DATABASE_DESIGN.md](../backend/DATABASE_DESIGN.md).
2. **Authentication & RBAC:** Wire authentication and server-side RBAC per [AUTHENTICATION.md](../backend/AUTHENTICATION.md) and [AUTHORIZATION.md](../backend/AUTHORIZATION.md).
3. **Admin & Manager Core:** Single-park provisioning (`/api/v1/admin/*`) and park pricing, date opening/capacity, and `Park Staff` management (`/api/v1/manager/*`).
4. **Operator Onboarding:** Operator registration (`/api/v1/operators/*`), `PENDING_APPROVAL` gate, manager approval decision, and `APPROVED` profile editing.
5. **Booking & Payment *(Gated by `UD-001`, `UD-002`, `UD-003`)*:** Capacity reservation, payment processing, and ticket issuance.
6. **Gate QR Validation:** `/api/v1/gate/validate` idempotent entry validation and mobile-first `(staff)` scanner UI.
