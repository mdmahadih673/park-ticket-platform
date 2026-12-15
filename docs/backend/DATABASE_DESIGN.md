# Database Design: Park Ticket & Management Platform (Draft)

> **Status:** Draft — Pending Stakeholder Review and Approval  
> **Target Engine:** MongoDB Atlas (MongoDB Node.js Driver 7 `^7.10.0`, Replica Set Enabled)  
> **Canonical requirements:** [REQUIREMENTS.md](../domain/REQUIREMENTS.md) and product decisions in [PRODUCT_OVERVIEW.md](../product/PRODUCT_OVERVIEW.md) and [BUSINESS_MODEL.md](../product/BUSINESS_MODEL.md). This document is canonical for MongoDB collections, fields, indexes, validation, and data-access constraints. It does not define UI behavior or settle unresolved business decisions.  
> **Scope Model:** Single-Park Management and Ticket Booking Platform *(Bangladesh, `BDT`, `Asia/Dhaka`)*

---

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    User ||--o| Park : "manages_or_provisions"
    User ||--o{ Booking : "places"
    User ||--o| OperatorProfile : "owns"
    User ||--o{ GateScanAttempt : "performs"
    User ||--o{ AuditLog : "triggers"

    Park ||--o{ DailyCapacityLedger : "opens_dates"
    Park ||--o{ Booking : "hosts"
    Park ||--o{ OperatorProfile : "contains"

    DailyCapacityLedger ||--o{ Booking : "reserves_capacity"

    Booking ||--|| PaymentRecord : "has_summary"
    PaymentRecord ||--o{ PaymentAttempt : "tracks_attempts"
    Booking ||--o{ Ticket : "issues"

    Ticket ||--o{ GateScanAttempt : "logs_scans"

    OperatorProfile ||--o{ OperatorMonthlyFeeRecord : "tracks_monthly_fees"
```

---

## 2. Embedding vs. Referencing Strategy

| Relationship | Strategy | Rationale |
| :--- | :--- | :--- |
| **`User` & Better Auth (`session`, `account`, `verification`)** | **Better Auth MongoDB Adapter Collections + `users` / domain fields** | Better Auth `1.7.29` manages auth sessions, email/password credentials, and Google OAuth accounts (`account` collection). Application role (`role`), `is_active`, and `created_by_user_id` live on the user document (or linked profile) for server-side RBAC. |
| **`Park` → `DailyCapacityLedger`** | **Referencing (`park_id`)** | Each opened date is a separate `daily_capacity_ledgers` document so concurrent bookings for different dates do not contend on a single `Park` document, and atomic `findOneAndUpdate` / multi-document transactions lock only the target date. |
| **`Booking` → `PaymentRecord`** | **Referencing (`payment_records` 1:1 via `booking_id`)** *(or embedded summary)* | Kept as a dedicated `payment_records` collection (1:1 unique `booking_id`) to preserve clean separation between booking capacity state and payment settlement state (`UD-001`) while keeping `Booking` documents compact. |
| **`PaymentRecord` → `PaymentAttempt`** | **Referencing (`payment_attempts`, `booking_id`, `payment_record_id`)** | Unbounded retry/callback history and strict unique `idempotency_key` enforcement require a top-level collection rather than an unbounded embedded array. |
| **`Booking` → `Ticket`** | **Referencing (`tickets`, `booking_id`)** | Gate validation queries directly by `Ticket.token` (`unique` index) and performs atomic `findOneAndUpdate` on the target ticket document without loading or locking the parent `Booking`. Also supports both `1` shared QR and `N` per-visitor QRs (`UD-003`). |
| **`Ticket` → `GateScanAttempt`** | **Referencing (`gate_scan_attempts`, `scan_attempt_id`)** | Append-only audit/idempotency log; `scan_attempt_id` (`unique` index) serves as the sole idempotency key (`EC-003`), supporting `INVALID_TOKEN` scans where `ticket_id` is `null`. |
| **`OperatorProfile` → `OperatorMonthlyFeeRecord`** | **Referencing (`operator_monthly_fee_records`, `operator_id`)** | Monthly records grow over time and need unique `(operator_id, billing_month)` indexing (`UD-004`). |

---

## 3. MongoDB Collections & Document Schemas

### 3.1 Enumerated String Values (Validated with Zod & Schema Validators)
- `UserRole`: `CUSTOMER`, `PARK_STAFF`, `SHOP_OWNER`, `ENTERTAINMENT_OPERATOR`, `PRIMARY_PARK_MANAGER`, `SUPER_ADMIN`
- `BookingType`: `INDIVIDUAL`, `GROUP`
- `BookingStatus`: `PENDING_PAYMENT`, `RESERVED`, `CONFIRMED`, `EXPIRED`, `CANCELLED` *(exact active transitions governed by `UD-001`, `UD-002`)*
- `PaymentStatus`: `UNPAID`, `PENDING`, `PAID`, `FAILED`, `CANCELLED`
- `PaymentAttemptStatus`: `INITIATED`, `PENDING`, `SUCCEEDED`, `FAILED`, `CANCELLED`
- `TicketStatus`: `VALID`, `PARTIALLY_REDEEMED`, `REDEEMED`, `VOID`
- `ScanOutcome`: `APPROVED`, `IDEMPOTENT_RETRY`, `INVALID_TOKEN`, `UNCONFIRMED_BOOKING`, `WRONG_DATE`, `ALREADY_REDEEMED`
- `OperatorType`: `SHOP`, `ENTERTAINMENT_CENTER`
- `OperatorStatus`: `PENDING_APPROVAL`, `APPROVED`, `REJECTED`, `SUSPENDED`
- `FeeStatus`: `PENDING`, `PAID`, `OVERDUE`, `WAIVED`

*Identifier & Currency Convention:* Application-level UUID strings (`id: string`) or `ObjectId` may be used as document `_id` / `id` (kept consistent with UUID format in API contracts); `BDT` monetary fields use `Decimal128` (or exact integer/2-decimal numeric representation) and dates use UTC `Date` / `YYYY-MM-DD` strings evaluated in `Asia/Dhaka` (`NFR-006`).

### 3.2 Core Collections

#### `users` *(Better Auth `user` collection + RBAC fields)*
| Field | BSON / JS Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` / `id` | `ObjectId` / `UUID String` | Primary identifier |
| `email` | `String` | Required, unique login identifier |
| `full_name` (`name`) | `String` | Display name |
| `role` | `String` (`UserRole`) | Role-based access (`FR-002`, default `CUSTOMER` on self-registration) |
| `is_active` | `Boolean` | Default `true`; used to deactivate `Park Staff` (`FR-025`) |
| `created_by_user_id` | `String \| null` | Reference → `users.id` (Manager creating Staff, Admin creating Manager) |
| `created_at` | `Date` | UTC timestamp |
| `updated_at` | `Date` | UTC timestamp |

*(Password hashes for email/password and Google OAuth provider links are stored by Better Auth `1.7.29` in its `account`, `session`, and `verification` collections.)*

#### `parks` *(Single-Park Enforced — `BR-001`)*
| Field | BSON / JS Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` / `id` | `UUID String` | Primary identifier |
| `singleton_key` | `Int32` | Constant `1`, unique index enforces single park (`BR-001`) |
| `name` | `String` | Park display name (`FR-005`) |
| `description` | `String \| null` | Park overview |
| `operating_hours` | `String \| null` | Informational hours |
| `ticket_price_bdt` | `Decimal128` / `Number` | General entry unit price in `BDT` (`>= 0`) |
| `manager_user_id` | `String` | Unique reference → `users.id` (`PRIMARY_PARK_MANAGER`) |
| `provisioned_by_admin_id` | `String` | Reference → `users.id` (`SUPER_ADMIN`) |
| `created_at` | `Date` | |
| `updated_at` | `Date` | |

#### `daily_capacity_ledgers` (`FR-007`, `FR-008`, `EC-005`)
| Field | BSON / JS Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` / `id` | `UUID String` | Primary identifier |
| `park_id` | `String` | Reference → `parks.id` |
| `operating_date` | `String` (`YYYY-MM-DD`) | Evaluated in `Asia/Dhaka` (`NFR-006`) |
| `is_open` | `Boolean` | Default `false`; explicit date-opening flag (`EC-005`) |
| `capacity_limit` | `Int32` | Non-negative (`>= 0`) |
| `reserved_headcount` | `Int32` | Default `0`, non-negative (`>= 0`) |
| `updated_by_user_id` | `String` | Reference → `users.id` |
| `created_at` | `Date` | |
| `updated_at` | `Date` | |

#### `bookings` (`FR-010`–`FR-013`)
| Field | BSON / JS Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` / `id` | `UUID String` | Primary identifier |
| `booking_reference` | `String` | Unique human-readable reference code |
| `customer_id` | `String` | Reference → `users.id` (`CUSTOMER`) |
| `park_id` | `String` | Reference → `parks.id` |
| `capacity_ledger_id` | `String` | Reference → `daily_capacity_ledgers.id` |
| `operating_date` | `String` (`YYYY-MM-DD`) | Visit date (`Asia/Dhaka`) |
| `booking_type` | `String` (`BookingType`) | `INDIVIDUAL` (`1`) or `GROUP` (`>1`) |
| `visitor_count` | `Int32` | `>= 1` |
| `unit_price_bdt` | `Decimal128` / `Number` | Snapshot of entry price at booking time |
| `total_amount_bdt` | `Decimal128` / `Number` | Total booking amount (`UD-003` pricing note) |
| `status` | `String` (`BookingStatus`) | Lifecycle state (`FR-012`) |
| `holds_capacity` | `Boolean` | Default `true`; whether booking counts toward `reserved_headcount` (`UD-001`, `UD-002`) |
| `hold_expires_at` | `Date \| null` | Optional expiration for pending online payment (`UD-001`) |
| `confirmed_at` | `Date \| null` | Timestamp when confirmed |
| `created_at` | `Date` | |
| `updated_at` | `Date` | |

#### `payment_records` *(1:1 Summary per Booking — `UD-001`)*
| Field | BSON / JS Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` / `id` | `UUID String` | Primary identifier |
| `booking_id` | `String` | Unique reference → `bookings.id` |
| `amount_bdt` | `Decimal128` / `Number` | Expected settlement amount (`BDT`) |
| `status` | `String` (`PaymentStatus`) | Default `UNPAID` |
| `flow_type` | `String \| null` | Pending `UD-001` (online vs. pay-at-gate) |
| `settled_at` | `Date \| null` | Timestamp when paid |
| `created_at` | `Date` | |
| `updated_at` | `Date` | |

#### `payment_attempts` *(1:N Attempts per PaymentRecord — `UD-001`)*
| Field | BSON / JS Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` / `id` | `UUID String` | Primary identifier |
| `payment_record_id` | `String` | Reference → `payment_records.id` |
| `booking_id` | `String` | Reference → `bookings.id` |
| `idempotency_key` | `String` | Unique key preventing duplicate payment initiation/webhooks |
| `provider` | `String \| null` | Abstracted provider name (pending `UD-001`) |
| `method` | `String \| null` | Payment method (pending `UD-001`) |
| `amount_bdt` | `Decimal128` / `Number` | Attempted amount |
| `status` | `String` (`PaymentAttemptStatus`) | Attempt lifecycle status |
| `external_reference` | `String \| null` | Gateway/MFS transaction ID if applicable |
| `failure_reason` | `String \| null` | Error/decline details |
| `created_at` | `Date` | |
| `updated_at` | `Date` | |

#### `tickets` (`FR-014`, `FR-015`, `NFR-003`, `UD-003`)
| Field | BSON / JS Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` / `id` | `UUID String` | Primary identifier |
| `booking_id` | `String` | Reference → `bookings.id` |
| `token` | `String` | Unique 256-bit cryptographic URL-safe token (`NFR-003`) |
| `visit_date` | `String` (`YYYY-MM-DD`) | Must match `Asia/Dhaka` operating date at gate |
| `entitled_count` | `Int32` | `1` or `N` depending on `UD-003` (`>= 1`) |
| `redeemed_count` | `Int32` | Default `0` (`0 <= redeemed_count <= entitled_count`) |
| `status` | `String` (`TicketStatus`) | Default `VALID` |
| `redeemed_at` | `Date \| null` | Timestamp of latest redemption |
| `created_at` | `Date` | |
| `updated_at` | `Date` | |

#### `gate_scan_attempts` *(Immutable Gate Scan Log & Idempotency Source of Truth — `EC-002`, `EC-003`, `NFR-008`)*
| Field | BSON / JS Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` / `id` | `UUID String` | Primary identifier |
| `scan_attempt_id` | `String` (UUID) | Unique client-generated UUID; sole idempotency key and source of truth |
| `ticket_id` | `String \| null` | Reference → `tickets.id` (`null` when `INVALID_TOKEN`) |
| `staff_user_id` | `String` | Reference → `users.id` (`PARK_STAFF`) |
| `outcome` | `String` (`ScanOutcome`) | Original stored validation result (`APPROVED` or rejection) |
| `visitors_admitted` | `Int32` | `0` on rejection; `>= 1` on `APPROVED` |
| `scanned_at` | `Date` | Server UTC timestamp |

#### `operator_profiles` (`FR-020`–`FR-023`)
| Field | BSON / JS Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` / `id` | `UUID String` | Primary identifier |
| `user_id` | `String` | Unique reference → `users.id` (`SHOP_OWNER` or `ENTERTAINMENT_OPERATOR`) |
| `park_id` | `String` | Reference → `parks.id` |
| `operator_type` | `String` (`OperatorType`) | `SHOP` or `ENTERTAINMENT_CENTER` |
| `business_name` | `String` | Public/park-facing name |
| `description` | `String \| null` | Business description |
| `in_park_location` | `String \| null` | Location inside park |
| `operating_hours` | `String \| null` | Operating hours |
| `status` | `String` (`OperatorStatus`) | Default `PENDING_APPROVAL` (`FR-021`) |
| `reviewed_by_manager_id` | `String \| null` | Reference → `users.id` (`PRIMARY_PARK_MANAGER`) |
| `reviewed_at` | `Date \| null` | |
| `rejection_reason` | `String \| null` | Optional note on rejection |
| `created_at` | `Date` | |
| `updated_at` | `Date` | |

#### `operator_monthly_fee_records` *(Fixed Monthly Fee Tracking — `UD-004`)*
| Field | BSON / JS Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` / `id` | `UUID String` | Primary identifier |
| `operator_id` | `String` | Reference → `operator_profiles.id` |
| `billing_month` | `String` (`YYYY-MM-01`) | Normalized month key |
| `fee_amount_bdt` | `Decimal128` / `Number` | Fixed monthly fee (`0%` revenue commission per `BR-007`) |
| `status` | `String` (`FeeStatus`) | Default `PENDING` |
| `recorded_by_user_id` | `String \| null` | Reference → `users.id` |
| `paid_at` | `Date \| null` | |
| `notes` | `String \| null` | |
| `created_at` | `Date` | |
| `updated_at` | `Date` | |

#### `audit_logs` *(Proposed Engineering Recommendation — `NFR-008`)*
| Field | BSON / JS Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` / `id` | `UUID String` | Primary identifier |
| `actor_user_id` | `String \| null` | Reference → `users.id` |
| `entity_type` | `String` | e.g., `Booking`, `DailyCapacityLedger`, `OperatorProfile` |
| `entity_id` | `String` | Target document ID |
| `action` | `String` | State transition or mutation name |
| `metadata` | `Object \| null` | Non-secret contextual diff |
| `created_at` | `Date` | |

---

## 4. MongoDB Indexes & Validation Rules

### Unique Indexes
- `users`: `{ email: 1 }` (`unique: true`)
- `parks`: `{ singleton_key: 1 }` (`unique: true`) and `{ manager_user_id: 1 }` (`unique: true`)
- `daily_capacity_ledgers`: `{ park_id: 1, operating_date: 1 }` (`unique: true`)
- `bookings`: `{ booking_reference: 1 }` (`unique: true`)
- `payment_records`: `{ booking_id: 1 }` (`unique: true`)
- `payment_attempts`: `{ idempotency_key: 1 }` (`unique: true`)
- `tickets`: `{ token: 1 }` (`unique: true`)
- `gate_scan_attempts`: `{ scan_attempt_id: 1 }` (`unique: true`)
- `operator_profiles`: `{ user_id: 1 }` (`unique: true`)
- `operator_monthly_fee_records`: `{ operator_id: 1, billing_month: 1 }` (`unique: true`)

### Query Performance Indexes
- `bookings`: `{ customer_id: 1, created_at: -1 }` — Customer `My Bookings` list.
- `bookings`: `{ operating_date: 1, status: 1 }` — Manager daily attendance queries.
- `bookings`: `{ status: 1, hold_expires_at: 1 }` — Expiring pending-payment holds (`UD-001`).
- `payment_attempts`: `{ booking_id: 1, created_at: -1 }` — Payment attempt history lookup.
- `tickets`: `{ booking_id: 1 }` — Fetching tickets for a booking.
- `gate_scan_attempts`: `{ ticket_id: 1, scanned_at: -1 }` — Scan history per ticket.
- `operator_profiles`: `{ status: 1, created_at: -1 }` — Manager approval queue.

### Collection Schema Validation (`$jsonSchema`)
- Enforce `parks.singleton_key == 1`, `daily_capacity_ledgers.capacity_limit >= 0`, `daily_capacity_ledgers.reserved_headcount >= 0`, `bookings.visitor_count >= 1`, `tickets.entitled_count >= 1`, and `tickets.redeemed_count >= 0` at the MongoDB collection validator level alongside Zod validation in Express.

---

## 5. Role & Permission Data Model

- **Stored Role:** `users.role` (`UserRole`) is the authoritative identity role.
- **Permission Enforcement (`PERM-001`–`PERM-010`):**
  - Enforced in Express middleware/services via a declarative RBAC policy map keyed by `UserRole` plus live MongoDB state checks (`user.is_active === true`, `operator_profile.status === "APPROVED"`, `booking.customer_id === session.userId`).
  - Unresolved permissions (`UD-004` fee tracking, `UD-006` manager gate scan / Super Admin overrides) remain disabled by default behind explicit policy flags until confirmed.

---

## 6. Transaction & Concurrency Requirements (MongoDB Atlas)

MongoDB Atlas replica sets support multi-document ACID transactions (`client.startSession()` + `session.withTransaction(...)`) and single-document atomic conditional updates (`findOneAndUpdate`).

### 6.1 Capacity Reservation Transaction (`NFR-001`, `EC-001`, `EC-005`)
Inside `session.withTransaction(...)`:
1. Perform an atomic conditional update on `daily_capacity_ledgers`:
   ```js
   const updatedLedger = await db.collection("daily_capacity_ledgers").findOneAndUpdate(
     {
       park_id: parkId,
       operating_date: operatingDate,
       is_open: true,
       $expr: { $lte: [{ $add: ["$reserved_headcount", qty] }, "$capacity_limit"] },
     },
     { $inc: { reserved_headcount: qty }, $set: { updated_at: now } },
     { session, returnDocument: "after" }
   );
   ```
2. If `updatedLedger` is `null`: query the ledger row read-only to distinguish `DATE_NOT_AVAILABLE` (missing or `is_open === false`) from `CAPACITY_EXCEEDED`, abort transaction, and return `409`.
3. Insert `bookings` document and `payment_records` document inside the same `session`, then commit.

### 6.2 Capacity Reduction Guard
- Runs inside `session.withTransaction(...)` reading and updating `daily_capacity_ledgers`. If `new_capacity_limit < reserved_headcount`, behavior follows the configurable policy guard (`UD` undecided: reject below reserved vs. freeze new bookings while honoring existing bookings).

### 6.3 Gate QR Redemption Transaction (`EC-002`, `EC-003`)
Inside `session.withTransaction(...)`:
1. Check `gate_scan_attempts` for `scan_attempt_id`: if a document already exists, return the original stored `outcome`, `visitors_admitted`, and `scanned_at` without modifying `tickets` or inserting a duplicate attempt.
2. Fetch `ticket` by `token` and its parent `booking` within `session`.
3. Validate token existence, `booking.status === "CONFIRMED"`, `ticket.visit_date === today (Asia/Dhaka)`, and `ticket.redeemed_count < ticket.entitled_count`.
4. On valid scan: atomically update `tickets` with `findOneAndUpdate` matching `{ _id: ticket._id, redeemed_count: { $lt: ticket.entitled_count } }` to increment `redeemed_count` (per `UD-003` step) and update `status` / `redeemed_at`; if `null` (lost race), abort and treat as `ALREADY_REDEEMED`. Insert `gate_scan_attempts` (`scan_attempt_id`, `outcome: "APPROVED"`, `visitors_admitted`).
5. On failure: insert `gate_scan_attempts` (`scan_attempt_id`, rejection `outcome`, `visitors_admitted: 0`) and commit without modifying `tickets`.
6. *(Concurrent duplicate `scan_attempt_id` protection:)* The unique index on `gate_scan_attempts.scan_attempt_id` causes duplicate-key error `11000` if two identical retries race; catch `11000`, abort, and read/return the committed `gate_scan_attempts` document.
