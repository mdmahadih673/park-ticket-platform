# Task Breakdown

> **Authority:** Task sequencing is canonical in `docs/planning/`; business scope and decision status are canonical in [REQUIREMENTS.md](../domain/REQUIREMENTS.md). This breakdown does not redefine either.

## Backlog by Module *(Do Not Start Without Approval)*

### Module 1: Database & RBAC Core
- [ ] Set up database indexes/validators per [DATABASE_DESIGN.md](../backend/DATABASE_DESIGN.md).
- [ ] Set up authentication and RBAC guards per [AUTHENTICATION.md](../backend/AUTHENTICATION.md) and [AUTHORIZATION.md](../backend/AUTHORIZATION.md).

### Module 2: Super Admin & Park Provisioning
- [ ] Implement `POST /api/v1/admin/park/provision` and `/admin/*` UI pages.
- [ ] Implement `GET/PATCH /api/v1/admin/settings`.

### Module 3: Primary Park Manager & Park Staff
- [ ] Implement `PATCH /api/v1/manager/park` and `PUT /api/v1/manager/capacity/{operatingDate}`.
- [ ] Implement `/api/v1/manager/staff` CRUD (`is_active` toggle) and `(manager)` UI pages.

### Module 4: Independent Operators
- [ ] Implement `POST /api/v1/operators/register`, `GET /api/v1/operators/me`, and `PATCH /api/v1/operators/me/profile` (`APPROVED` gate).
- [ ] Implement `/api/v1/manager/operators` list and `/decision` endpoint, plus `(operator)` UI pages.
- [ ] *Blocked on `UD-004` / `UD-005`:* Monthly fee billing/tracking and extended operator workspace features.

### Module 5: Customer Booking, Payments & QR Validation
- [ ] Implement `GET /api/v1/park` and `GET /api/v1/park/availability`.
- [ ] Implement `POST/GET /api/v1/bookings` and `GET /api/v1/bookings/{bookingId}`.
- [ ] *Blocked on `UD-001` / `UD-002` / `UD-003`:* Finalize `POST /api/v1/bookings/{bookingId}/payments`, hold expiration, cancellation/refunds, and group QR issuance/entry mode.
- [ ] Implement `POST /api/v1/gate/validate` and `(staff)` QR scanner UI per [BACKEND_ARCHITECTURE.md](../backend/BACKEND_ARCHITECTURE.md).
