# Booking Lifecycle & Capacity Rules

> **Authority:** Requirement and lifecycle expectations are canonical in [REQUIREMENTS.md](./REQUIREMENTS.md). This page organizes their booking lifecycle domain view; backend and database designs describe implementation constraints and do not resolve `UD-001`–`UD-006`.

## 1. Booking Types (`FR-010`)
- **Individual Booking (`INDIVIDUAL`):** `visitor_count = 1`.
- **Group Booking (`GROUP`):** `visitor_count >= 2` *(min/max limits, pricing parity, and single-vs-per-visitor QR issuance are pending `UD-003`)*.

## 2. Three-Stage Lifecycle (`FR-012`)
1. **Booking Created / Capacity Reserved (`PENDING_PAYMENT` / `RESERVED`):**
   - Requires an authenticated `CUSTOMER` (`FR-004`).
   - Target `operating_date` must be explicitly opened (`is_open = true`) by the `Primary Park Manager` (`EC-005`).
   - System atomically checks `reserved_headcount + visitor_count <= capacity_limit` and increments `reserved_headcount`.
2. **Payment Status (`PaymentRecord` & `PaymentAttempt`):**
   - Settlement flow, hold expiration (`hold_expires_at`), and capacity release on unpaid expiration are **pending `UD-001`**.
3. **Confirmed / Ticket Issued (`CONFIRMED`):**
   - Generates unique, non-guessable 256-bit QR ticket token(s) (`FR-014`, `NFR-003`) visible only to the owning Customer (`AC-003`).

## 3. Cancellations & Capacity Reduction
- **Cancellations / Refunds / Rescheduling:** Policy and capacity-release behavior are **pending `UD-002`**.
- **Manager Capacity Reduction:** Reducing `capacity_limit` below `reserved_headcount` is guarded transactionally; exact policy (reject vs. freeze new bookings while honoring existing confirmed bookings) is **undecided**.
