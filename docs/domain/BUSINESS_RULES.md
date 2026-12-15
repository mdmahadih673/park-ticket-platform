# Business Rules & Unresolved Decisions

> **Authority:** Approved requirements and unresolved decision status are canonical in [REQUIREMENTS.md](./REQUIREMENTS.md). Product/commercial decisions are canonical in [BUSINESS_MODEL.md](../product/BUSINESS_MODEL.md). This page is a domain-oriented reference; in case of conflict, follow those canonical documents.

## Confirmed Business Rules
- **`BR-001` (Single-Park Scope):** Exactly one recreational park is supported; multi-park listings are prohibited.
- **`BR-002` (Currency & Market):** All pricing and transactions are in `BDT` (`৳`) for Bangladesh.
- **`BR-003` (Ticket Categories):** General entry tickets only (individual or group); no VIP/Student/Family tiers.
- **`BR-004` (Daily Capacity):** Enforced on a daily total visitor headcount basis; time-slot capacity is excluded from MVP.
- **`BR-005` (Account-Based Booking):** Customers must have an account to book and manage tickets.
- **`BR-006` (Entrance Revenue Ownership):** `Primary Park Manager` receives `100%` of entrance-ticket revenue.
- **`BR-007` (Operator Fee & Zero Commission):** Independent operators pay a fixed monthly fee, retain `100%` of their own revenue (`0%` commission), and require no automated split payouts.
- **`BR-008` (Operator Approval Requirement):** Independent operators must be approved by the `Primary Park Manager` before accessing business management features.
- **`BR-009` (Park Staff MVP Scope):** `Park Staff` permissions in MVP are restricted to QR verification and gate entry validation.

## Unresolved Business Decisions *(Do Not Invent)*
- **`UD-001`:** Payment methods & flow (online gateway/MFS vs. pay-at-gate), QR issuance trigger, and pending-payment hold timeout.
- **`UD-002`:** Cancellation, refund, and date-rescheduling policies (including capacity release rules).
- **`UD-003`:** Group booking min/max limits, pricing parity, single-vs-per-visitor QR issuance, and partial group arrival at gate.
- **`UD-004`:** Monthly operator fee settlement (off-platform manual tracking vs. in-platform billing) and overdue access restrictions.
- **`UD-005`:** Extended operator workspace scope beyond basic business profile (catalogs, menus, promotions).
- **`UD-006`:** `Super Admin` fallback overrides on park-level actions and `Primary Park Manager` direct QR scanning permissions.
