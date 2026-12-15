# API Specification: Park Ticket & Management Platform (Draft)

> **Status:** Draft — Pending Stakeholder Review and Approval  
> **Phase:** Phase 6 — API Specification  
> **Base Path:** `/api/v1` for custom REST endpoints only  
> **Companion File:** [openapi.yaml](./openapi.yaml)  
> **Authority:** This document and [openapi.yaml](./openapi.yaml) are canonical for HTTP methods, paths, request/response shapes, status codes, and API error contracts. Business behavior follows [REQUIREMENTS.md](../domain/REQUIREMENTS.md) and domain rules in `docs/domain/`; persistence details follow [DATABASE_DESIGN.md](../backend/DATABASE_DESIGN.md). This API contract does not resolve `UD-001`–`UD-006`.

---

## 1. Conventions, Auth, Pagination & Error Envelope

### 1.1 General Conventions
- **Content-Type:** `application/json; charset=utf-8` for all request and response bodies.
- **Currency (`NFR-006`):** Monetary amounts are in `BDT` (`NUMERIC(12,2)` represented as JSON numbers or decimal strings; schemas use numeric `number` with 2-decimal precision).
- **Dates & Timezone (`NFR-006`):** Operating dates use `YYYY-MM-DD` evaluated in `Asia/Dhaka` (`UTC+6`). Timestamps use ISO-8601 UTC (`date-time`).
- **Authentication:** `HttpOnly`, `Secure`, `SameSite=Lax` session cookie (`sessionAuth`). Unauthenticated requests to protected endpoints return `401 UNAUTHENTICATED`.
- **Authentication API boundary:** Better Auth endpoints are outside this custom `/api/v1` API. Browser requests use `/api/backend/api/auth/*`; the Next.js `/api/backend/*` route forwards them to Express `/api/auth/*`. See [AUTHENTICATION.md](../backend/AUTHENTICATION.md). Do not prefix Better Auth endpoints with `/api/v1`.
- **Server-Side RBAC (`NFR-002`):** Every protected endpoint verifies role (`UserRole`), `is_active`, and resource ownership/approval state. Unauthorized role/resource access returns `403 FORBIDDEN`.

### 1.2 Standard Error Response Envelope
```json
{
  "error": {
    "code": "CAPACITY_EXCEEDED",
    "message": "Requested visitor count exceeds remaining daily capacity.",
    "details": {
      "remaining_capacity": 4
    }
  }
}
```
Common error codes: `VALIDATION_ERROR` (`400`), `UNAUTHENTICATED` (`401`), `FORBIDDEN` (`403`), `OPERATOR_NOT_APPROVED` (`403`), `NOT_FOUND` (`404`), `INVALID_TOKEN` (`404`), `DATE_NOT_AVAILABLE` (`409`), `CAPACITY_EXCEEDED` (`409`), `CAPACITY_BELOW_RESERVED` (`409`), `UNCONFIRMED_BOOKING` (`409`), `WRONG_DATE` (`409`), `ALREADY_REDEEMED` (`409`), `PARK_ALREADY_PROVISIONED` (`409`), `EMAIL_ALREADY_EXISTS` (`409`).

### 1.3 Pagination, Filtering & Sorting
Collection endpoints (`GET /bookings`, `GET /manager/bookings`, `GET /manager/operators`, `GET /manager/staff`) support:
- `page` (integer, default `1`, min `1`)
- `limit` (integer, default `20`, min `1`, max `100`)
- `sort` (e.g., `created_at:desc`, `created_at:asc`, `operating_date:asc`)
- Standard paginated envelope:
```json
{
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total_items": 42,
    "total_pages": 3
  }
}
```

---

## 2. RBAC Endpoint Matrix (All 6 Roles)

This matrix covers custom `/api/v1` endpoints only. Better Auth owns sign-up, sign-in, sign-out, session, and OAuth endpoints on its separate `/api/auth/*` mount; their browser-facing proxy path is `/api/backend/api/auth/*`.

| Endpoint Group | Customer | Park Staff | Shop Owner | Ent. Operator | Primary Park Manager | Super Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `GET /park`, `GET /park/availability` | Yes (Public) | Yes (Public) | Yes (Public) | Yes (Public) | Yes (Public) | Yes (Public) |
| `POST/GET /bookings`, `GET /bookings/{id}`, `POST /bookings/{id}/payments` | Own Only | No | No | No | No | No |
| `POST /gate/validate` | No | Active Only | No | No | Undecided (`UD-006`) | No |
| `POST /operators/register` | Public | Public | Public | Public | Public | Public |
| `GET /operators/me` | No | No | Yes | Yes | No | No |
| `PATCH /operators/me/profile` | No | No | Approved Only | Approved Only | No | No |
| `/manager/*` endpoints | No | No | No | No | Yes | Undecided (`UD-006`) |
| `/admin/*` endpoints | No | No | No | No | No | Yes |

---

## 3. Endpoints by Module

### 3.1 Authentication boundary (Better Auth, outside `/api/v1`)

Authentication is handled by Better Auth, not by custom `/api/v1/auth/*` endpoints. The frontend client calls `/api/backend/api/auth/*`; Next.js proxies those requests to the internal Express mount at `/api/auth/*` and forwards request cookies, response cookies, and redirects. Better Auth owns the precise authentication endpoint shapes. See [AUTHENTICATION.md](../backend/AUTHENTICATION.md) for configuration and proxy details.

### 3.2 Single-Park & Availability (`/api/v1/park`)
- **`GET /api/v1/park`** *(Public — `FR-005`, `BR-001`)*
  - **Responses:** `200` `{ park: { id, name, description, operating_hours, ticket_price_bdt }, approved_operators: [...] }`.
- **`GET /api/v1/park/availability`** *(Public — `FR-008`, `FR-009`, `EC-005`)*
  - **Query Params:** `from` (`YYYY-MM-DD`), `to` (`YYYY-MM-DD`).
  - **Behavior:** Returns opened `DailyCapacityLedger` dates (`is_open = true`) within range with `remaining_capacity = max(0, capacity_limit - reserved_headcount)` and `is_bookable`.

### 3.3 Bookings & Payments (`/api/v1/bookings`)
- **`POST /api/v1/bookings`** *(`CUSTOMER` — `FR-010`–`FR-012`, `NFR-001`)*
  - **Body:** `{ operating_date: "YYYY-MM-DD", booking_type: "INDIVIDUAL" | "GROUP", visitor_count: integer (>=1) }`
  - **Validation:** If `booking_type === "INDIVIDUAL"`, `visitor_count` must equal `1`. If `"GROUP"`, `visitor_count` must be `>= 2` *(min/max group rules pending `UD-003`)*.
  - **Behavior:** Atomically reserves capacity for `operating_date` if the date is open (`is_open = true`) and `reserved_headcount + visitor_count <= capacity_limit`, then creates `Booking` and `PaymentRecord` *(see [DATABASE_DESIGN.md](../backend/DATABASE_DESIGN.md))*.
  - **Responses:** `201` (`BookingDetail`), `400` (`VALIDATION_ERROR`), `409` (`DATE_NOT_AVAILABLE` | `CAPACITY_EXCEEDED`).
- **`GET /api/v1/bookings`** *(`CUSTOMER` — `FR-013`)*
  - **Query Params:** `page`, `limit`, `status` (optional), `sort` (`created_at:desc` | `created_at:asc` | `operating_date:asc`).
  - **Responses:** `200` Paginated list of `BookingSummary` owned by `session.userId`.
- **`GET /api/v1/bookings/{bookingId}`** *(`CUSTOMER` owner — `FR-013`, `AC-003`)*
  - **Responses:** `200` (`BookingDetail` with `payment_record` and `tickets` if `CONFIRMED`), `403` (`FORBIDDEN`), `404` (`NOT_FOUND`).
- **`POST /api/v1/bookings/{bookingId}/payments`** *(`CUSTOMER` owner — **Pending `UD-001`**)*
  - **Headers:** `Idempotency-Key` (required string, maps to `PaymentAttempt.idempotency_key`).
  - **Body:** `{ method?: string }` *(exact payload pending `UD-001` online vs. pay-at-gate decision)*.
  - **Behavior:** Records `PaymentAttempt` idempotently using `Idempotency-Key` *(exact checkout flow pending `UD-001`)*.
  - **Responses:** `201` (or `200` on idempotent replay) with `PaymentAttemptResult` (`{ payment_record: PaymentRecord, payment_attempt: PaymentAttempt }`), `409` (`INVALID_BOOKING_STATE`).

### 3.4 Gate QR Validation (`/api/v1/gate`)
- **`POST /api/v1/gate/validate`** *(Active `PARK_STAFF` — `FR-016`–`FR-019`, `EC-002`, `EC-003`)*
  - **Body:** `{ token: string, scan_attempt_id: UUID }`
  - **Transaction & Idempotency:**
    1. Checks `GateScanAttempt` for `scan_attempt_id`. If found, returns the original stored result (`outcome`, `visitors_admitted`, `scanned_at`, `idempotent_replay: true`) without modifying `Ticket`.
    2. Atomically validates the QR token, `Booking.status === CONFIRMED`, `visit_date === today (Asia/Dhaka)`, and `redeemed_count < entitled_count` (`UD-003` configurable step).
    3. Inserts `GateScanAttempt` with `scan_attempt_id` as sole idempotency key.
  - **Responses:**
    - `200` (`APPROVED` or idempotent replay)
    - `404` (`INVALID_TOKEN`)
    - `409` (`UNCONFIRMED_BOOKING` | `WRONG_DATE` | `ALREADY_REDEEMED` including `redeemed_at`)

### 3.5 Independent Operators (`/api/v1/operators`)
- **`POST /api/v1/operators/register`** *(Public — `FR-020`)*
  - **Body:** `{ email, password, full_name, operator_type: "SHOP" | "ENTERTAINMENT_CENTER", business_name, description?, in_park_location?, operating_hours? }`
  - **Behavior:** Creates `User` + `OperatorProfile` with `status = PENDING_APPROVAL`.
  - **Responses:** `201` (`OperatorProfile`), `409` (`EMAIL_ALREADY_EXISTS`).
- **`GET /api/v1/operators/me`** *(`SHOP_OWNER` | `ENTERTAINMENT_OPERATOR` — `FR-021`)*
  - **Responses:** `200` (`OperatorProfile` including current `status` and `rejection_reason` if any).
- **`PATCH /api/v1/operators/me/profile`** *(Approved Operator Only — `FR-023`, `AC-008`)*
  - **Body:** `{ business_name?, description?, in_park_location?, operating_hours? }` *(extended catalog/offers pending `UD-005`)*.
  - **Responses:** `200` (`OperatorProfile`), `403` (`OPERATOR_NOT_APPROVED`).

### 3.6 Primary Park Manager (`/api/v1/manager`)
- **`PATCH /api/v1/manager/park`** *(`PRIMARY_PARK_MANAGER` — `FR-006`)*
  - **Body:** `{ name?, description?, operating_hours?, ticket_price_bdt? }`
  - **Responses:** `200` (`Park`).
- **`PUT /api/v1/manager/capacity/{operatingDate}`** *(`PRIMARY_PARK_MANAGER` — `FR-007`, `EC-005`)*
  - **Path Param:** `operatingDate` (`YYYY-MM-DD`).
  - **Body:** `{ is_open: boolean, capacity_limit: integer (>=0) }`
  - **Behavior:** Atomically updates `is_open` and `capacity_limit` for `operatingDate`. If `capacity_limit < reserved_headcount`, applies the configurable undecided capacity-reduction guard (`409 CAPACITY_BELOW_RESERVED` or freeze).
  - **Responses:** `200` (`DailyCapacityLedger`), `409` (`CAPACITY_BELOW_RESERVED`).
- **`GET /api/v1/manager/bookings`** *(`PRIMARY_PARK_MANAGER` — `FR-026`)*
  - **Query Params:** `page`, `limit`, `operating_date`, `status`, `sort`.
  - **Responses:** `200` Paginated `BookingSummary` list.
- **`GET /api/v1/manager/operators`** *(`PRIMARY_PARK_MANAGER` — `FR-022`)*
  - **Query Params:** `page`, `limit`, `status`, `operator_type`, `sort`.
  - **Responses:** `200` Paginated `OperatorProfile` list.
- **`POST /api/v1/manager/operators/{operatorId}/decision`** *(`PRIMARY_PARK_MANAGER` — `FR-022`)*
  - **Body:** `{ decision: "APPROVED" | "REJECTED" | "SUSPENDED", rejection_reason?: string }`
  - **Responses:** `200` (`OperatorProfile`), `404` (`NOT_FOUND`).
- **`GET /api/v1/manager/staff`** *(`PRIMARY_PARK_MANAGER` — `FR-025`)*
  - **Query Params:** `page`, `limit`, `is_active`, `sort` (`created_at:desc` | `created_at:asc` | `full_name:asc`, default `created_at:desc`).
  - **Responses:** `200` Paginated `UserSummary` list (`role = PARK_STAFF`).
- **`POST /api/v1/manager/staff`** *(`PRIMARY_PARK_MANAGER` — `FR-025`)*
  - **Body:** `{ email, password, full_name }`
  - **Responses:** `201` (`UserSummary`), `409` (`EMAIL_ALREADY_EXISTS`).
- **`PATCH /api/v1/manager/staff/{staffId}`** *(`PRIMARY_PARK_MANAGER` — `FR-025`)*
  - **Body:** `{ is_active: boolean }`
  - **Responses:** `200` (`UserSummary`), `404` (`NOT_FOUND`).

*Pending `UD-004`:* Endpoints for `OperatorMonthlyFeeRecord` management will be added once off-platform vs. in-platform billing is decided.

### 3.7 Super Admin (`/api/v1/admin`)
- **`POST /api/v1/admin/park/provision`** *(`SUPER_ADMIN` — `FR-027`, `BR-001`)*
  - **Body:** `{ park: { name, description?, operating_hours?, ticket_price_bdt }, manager: { email, password, full_name } }`
  - **Behavior:** Atomically provisions the single `Park` and `PRIMARY_PARK_MANAGER` account.
  - **Responses:** `201` `{ park, manager }`, `409` (`PARK_ALREADY_PROVISIONED` | `EMAIL_ALREADY_EXISTS`).
- **`GET /api/v1/admin/settings`** & **`PATCH /api/v1/admin/settings`** *(`SUPER_ADMIN` — `PERM-010`)*
  - **Behavior:** Read/update platform-wide system configuration flags.
