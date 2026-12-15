# Domain Rules: Park Ticket & Management Platform

> **Authority:** Product scope and decisions are canonical in [PRODUCT_OVERVIEW.md](../product/PRODUCT_OVERVIEW.md); requirement statements are canonical in [REQUIREMENTS.md](./REQUIREMENTS.md). This page groups domain constraints and does not redefine product decisions.

## Core Domain Constraints
1. **Single-Park Domain (`BR-001`):** Every capacity record, booking, ticket, staff member, and independent operator belongs to the single provisioned park.
2. **Localization & Operating Date (`BR-002`, `NFR-006`):**
   - Monetary values use `BDT` (`৳`).
   - All park operating dates (`YYYY-MM-DD`) are evaluated in Bangladesh Standard Time (`Asia/Dhaka`, `UTC+6`).
3. **General Entry Only (`BR-003`):** MVP ticketing supports only general entry tickets via **Individual** (`visitor_count = 1`) or **Group** (`visitor_count > 1`) bookings. VIP, Student, Family, and special tiers are excluded.
4. **Daily Headcount Capacity (`BR-004`, `EC-005`):**
   - Capacity is enforced per operating date by total visitor headcount, not time slots.
   - Dates are not bookable unless explicitly opened (`is_open = true`) by the `Primary Park Manager`.
5. **Account-Based Booking (`BR-005`):** Customers must authenticate with a Customer account before booking or viewing tickets; guest checkout is excluded.
6. **Operator Approval Gate (`BR-008`):** `Shop Owners` and `Entertainment Center Operators` remain in `PENDING_APPROVAL` until approved by the `Primary Park Manager`.
7. **Gate Operations Scope (`BR-009`):** `Park Staff` permissions in the MVP are limited to QR ticket verification and entry validation.
