# Payment Rules

> **Authority:** Commercial decisions are canonical in [BUSINESS_MODEL.md](../product/BUSINESS_MODEL.md); payment requirements and unresolved decisions are canonical in [REQUIREMENTS.md](./REQUIREMENTS.md). This page organizes domain constraints. Payment data structures are canonical in [DATABASE_DESIGN.md](../backend/DATABASE_DESIGN.md).

## 1. Confirmed Financial Rules
- **Currency:** All prices and payment records are in `BDT` (`৳`) (`BR-002`).
- **Entrance Revenue (`BR-006`):** `100%` of entrance-ticket revenue belongs to the `Primary Park Manager`.
- **Operator Revenue (`BR-007`):** `Shop Owners` and `Entertainment Center Operators` pay a fixed monthly fee and retain `100%` of their business revenue with `0%` commission and no automated split payouts.

## 2. Data Abstraction (`UD-001`, `UD-004`)
- **`PaymentRecord` (`1:1` per Booking):** Tracks `amount_bdt`, `status` (`UNPAID`, `PENDING`, `PAID`, `FAILED`, `CANCELLED`), `flow_type`, and `settled_at`.
- **`PaymentAttempt` (`1:N` per PaymentRecord):** Tracks `idempotency_key` (`Idempotency-Key` header), `provider`, `method`, `amount_bdt`, `status`, and `external_reference`.
- **`OperatorMonthlyFeeRecord`:** Tracks `billing_month`, `fee_amount_bdt`, and `status` (`PENDING`, `PAID`, `OVERDUE`, `WAIVED`).

## 3. Pending Business Decisions *(Undecided)*
- **`UD-001` (Checkout Payment Flow):** Online gateway/MFS vs. pay-at-gate vs. hybrid, plus temporary hold timeout for pending online payments.
- **`UD-002` (Refunds):** Whether bookings are non-refundable or support partial/full refunds.
- **`UD-004` (Monthly Operator Fee Billing):** Off-platform manual status tracking vs. in-platform invoicing/collection and overdue access rules.
