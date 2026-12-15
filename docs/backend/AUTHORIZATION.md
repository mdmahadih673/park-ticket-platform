# Authorization & RBAC Architecture

> **Authority:** Permission rules are canonical in [ROLE_PERMISSIONS.md](../domain/ROLE_PERMISSIONS.md) and [REQUIREMENTS.md](../domain/REQUIREMENTS.md). This document describes their backend enforcement; route contracts are canonical in [API_SPECIFICATION.md](../api/API_SPECIFICATION.md).

## 1. Server-Side RBAC Enforcement (`NFR-002`)
Every protected `/api/v1/*` Express handler must enforce:
1. **Authenticated Session Check:** Missing/invalid session → `401 UNAUTHENTICATED`.
2. **Role Check (`UserRole`):** `CUSTOMER`, `PARK_STAFF`, `SHOP_OWNER`, `ENTERTAINMENT_OPERATOR`, `PRIMARY_PARK_MANAGER`, `SUPER_ADMIN` (`403 FORBIDDEN` on mismatch).
3. **Live Database State & Ownership Checks:**
   - **Active User (`FR-025`, `AC-009`):** `user.is_active === true` verified on protected requests (especially `PARK_STAFF` gate validation).
   - **Customer Isolation (`AC-003`):** `booking.customer_id === session.userId`.
   - **Operator Approval Gate (`FR-021`, `AC-008`):** `operator_profile.status === "APPROVED"` and `operator_profile.user_id === session.userId` required for `/api/v1/operators/me/profile`.

## 2. Unresolved Permissions (`UD-004`, `UD-006`)
Capabilities marked `Undecided` (`Primary Park Manager` direct gate validation, `Super Admin` park-level overrides, in-platform monthly fee tracking) are **disabled by default** behind explicit policy flags until stakeholders confirm them.
