# Software Requirements Specification: Park Ticket & Management Platform (Draft)

> **Status:** Draft — Pending Stakeholder Review and Approval  
> **Phase:** Phase 2 — Requirements Engineering  
> **Authority:** Canonical functional and non-functional requirements, user stories, acceptance criteria, permission requirements, and unresolved decisions. Product-level decisions and scope are canonical in [PRODUCT_OVERVIEW.md](../product/PRODUCT_OVERVIEW.md) and [BUSINESS_MODEL.md](../product/BUSINESS_MODEL.md). Detailed domain rule documents in this folder organize and reference these requirements; they must not supersede them.  
> **Scope Model:** Single-Park Management and Ticket Booking Platform with Independent In-Park Business Operators *(Not a multi-park marketplace)*

---

## 1. Functional Requirements

### 1.1 Authentication & Account Management
- **FR-001** `[US-001, BR-005]`: The system shall require Customers to register and authenticate with a Customer account before creating or viewing bookings.
- **FR-002** `[BR-001]`: The system shall support role-scoped authentication for all six roles: `Customer`, `Primary Park Manager`, `Park Staff`, `Shop Owner`, `Entertainment Center Operator`, and `Super Admin`.
- **FR-003** `[US-001]`: The system shall allow authenticated users to view their account identity and role information, and log out. *(Whether additional profile fields are user-editable in the MVP is to be confirmed.)*
- **FR-004** `[US-001, BR-005]`: The system shall prevent unauthenticated users (guests) from completing a ticket booking.

### 1.2 Single-Park & Capacity Management
- **FR-005** `[US-002, BR-001, BR-002]`: The system shall represent and display information for a single recreational park (name, description, general entry price in `BDT`, and operating details).
- **FR-006** `[US-005, BR-002, BR-003]`: The system shall allow the `Primary Park Manager` to configure and update the general entry ticket unit price in `BDT`.
- **FR-007** `[US-005, BR-004]`: The system shall allow the `Primary Park Manager` to configure the daily visitor capacity limit (total visitor headcount per operating date). *(Whether capacity is configured as a single default daily cap or per-date overrides is to be confirmed.)*
- **FR-008** `[US-002, US-003, BR-004]`: The system shall calculate remaining daily capacity for any selectable visit date as `configured_daily_capacity - total_capacity_holding_headcount`, summing visitor counts across all capacity-holding individual and group bookings for that date. *(Which non-confirmed booking states hold or release capacity—such as pending-payment holds or cancellations—depends on `UD-001` and `UD-002`.)*

### 1.3 Booking & Lifecycle Management
- **FR-009** `[US-002]`: The system shall allow an authenticated `Customer` to select a valid visit date and view whether daily capacity is available.
- **FR-010** `[US-003, BR-003]`: The system shall allow an authenticated `Customer` to create an **Individual Booking** (visitor quantity = `1`) or a **Group Booking** (visitor quantity > `1`) for general entry tickets. *(Group size limits and pricing rules are pending `UD-003`.)*
- **FR-011** `[US-003, BR-004]`: The system shall reject any booking request where the requested visitor quantity exceeds the remaining daily capacity (`FR-008`) for the selected date.
- **FR-012** `[US-003, BR-004]`: The system shall track each booking through three distinct lifecycle stages:
  1. **Booking Created / Capacity Reserved:** Visitor count is checked and reserved against remaining daily capacity (`FR-008`).
  2. **Payment Status:** Settlement of the booking amount *(flow, hold timeout, and release rules pending `UD-001`)*.
  3. **Confirmed / Ticket Issued:** Booking is finalized and eligible for QR ticket generation.
- **FR-013** `[US-004, BR-005]`: The system shall allow an authenticated `Customer` to view only their own past and upcoming bookings along with booking status and associated QR ticket(s).

### 1.4 Ticket & QR Issuance
- **FR-014** `[US-004, BR-003]`: Upon a booking reaching its confirmed state (`FR-012`), the system shall generate unique, non-guessable QR ticket token(s) bound to the booking ID, visit date, and valid entry status. *(Whether a group booking produces one shared QR with headcount or one QR per visitor is pending `UD-003`.)*
- **FR-015** `[US-004]`: The system shall display issued QR ticket(s) in the owning Customer's account so they can be presented at the park gate.

### 1.5 Gate Entry Validation (Park Staff)
- **FR-016** `[US-009, BR-009]`: The system shall provide `Park Staff` with an entry-validation interface to scan or enter a Customer's QR ticket token.
- **FR-017** `[US-009, BR-009]`: Upon validation, the system shall verify:
  1. The QR token exists and is authentic.
  2. The booking is in a valid/confirmed state (`FR-012`).
  3. The ticket's visit date matches the current park operating date (`Asia/Dhaka`).
  4. The ticket has not already been fully redeemed.
- **FR-018** `[US-009, BR-009]`: When validation succeeds, the system shall atomically mark the ticket (or redeemed headcount, if applicable under `UD-003`) as used/checked in and return a clear confirmation to `Park Staff`.
- **FR-019** `[US-009, BR-009]`: When validation fails, the system shall return a clear rejection reason (`Invalid Token`, `Wrong Date`, `Unconfirmed Booking`, or `Already Redeemed`) without modifying entry state.

### 1.6 Independent Operator Onboarding & Management
- **FR-020** `[US-010, US-012, BR-007]`: The system shall allow prospective `Shop Owners` and `Entertainment Center Operators` to register and submit an onboarding application with their business details (business name, operator type, description, and proposed in-park location/hours).
- **FR-021** `[US-010, US-012, BR-008]`: Newly registered `Shop Owners` and `Entertainment Center Operators` shall remain in a `Pending Approval` state and shall be blocked from accessing operator business management features until approved.
- **FR-022** `[US-006, BR-008]`: The system shall allow the `Primary Park Manager` to view pending operator applications and approve or reject them.
- **FR-023** `[US-011, US-013, BR-008]`: Once approved, the system shall grant the `Shop Owner` or `Entertainment Center Operator` access to manage only their own park-facing business profile. *(Additional workspace capabilities such as catalogs/menus/offers are pending `UD-005`.)*
- **FR-024** `[BR-007]`: Fixed monthly fee management (whether tracked manually off-platform or invoiced in-platform, and how overdue fees affect operator access) is pending `UD-004`.

### 1.7 Primary Park Manager & Super Admin Operations
- **FR-025** `[US-007]`: The system shall allow the `Primary Park Manager` to create, activate, and deactivate `Park Staff` accounts for the park, and deactivated `Park Staff` accounts shall be denied gate validation access.
- **FR-026** `[US-008, BR-004]`: The system shall provide the `Primary Park Manager` with an overview of daily bookings, total reserved visitor headcount, and remaining capacity per date.
- **FR-027** `[US-014, US-015, BR-001]`: The system shall allow the `Super Admin` to provision the initial single-park record, create/assign the `Primary Park Manager` account, and manage platform-level system settings.

---

## 2. Non-Functional Requirements

- **NFR-001 (Concurrency & Atomicity):** Capacity reservation during booking and ticket redemption during QR validation must execute atomically so concurrent requests cannot oversell daily capacity or allow duplicate gate entry.
- **NFR-002 (Security — Access Control):** All protected endpoints and UI actions must enforce server-side Role-Based Access Control (RBAC) matching the Role-Based Permissions matrix in Section 6.
- **NFR-003 (Security — QR Token Integrity):** QR ticket tokens must be cryptographically random or signed so they cannot be enumerated or guessed from sequential booking IDs.
- **NFR-004 (Security — Authentication):** Passwords must be stored using a strong adaptive hashing algorithm, and authenticated sessions/tokens must be protected against unauthorized access.
- **NFR-005 (Performance — Gate Validation):** QR ticket verification and redemption shall respond promptly under normal operating conditions to avoid gate queues. *(Proposed target, pending approval: `<= 2 seconds` per scan.)*
- **NFR-006 (Localization & Formatting):** The MVP UI must be in English, display all monetary amounts in `BDT` (`৳`), and evaluate park operating dates against Bangladesh Standard Time (`Asia/Dhaka`, `UTC+6`).
- **NFR-007 (Usability & Responsiveness):** Customer booking views and Park Staff QR validation views must be mobile-responsive for smartphone use at the park and gate.
- **NFR-008 (Proposed Engineering Recommendation — Auditability, pending approval):** State transitions for bookings, capacity updates, operator approvals, and ticket redemptions should be logged with timestamps and actor IDs for operational traceability.

---

## 3. User Stories

### Customer
- **US-001:** As a `Customer`, I want to create an account and log in so that I can book tickets and access them anytime.
- **US-002:** As a `Customer`, I want to view the park's details, entry ticket price in `BDT`, and date availability so that I can plan my visit.
- **US-003:** As a `Customer`, I want to book an individual or group general entry ticket for a specific date so that my group's entry is reserved.
- **US-004:** As a `Customer`, I want to view my QR ticket(s) in my account so that I can present them at the park gate.

### Primary Park Manager
- **US-005:** As a `Primary Park Manager`, I want to set the general entry ticket price and daily visitor capacity so that the park operates within safe limits.
- **US-006:** As a `Primary Park Manager`, I want to review and approve or reject `Shop Owner` and `Entertainment Center Operator` applications so that only authorized operators run inside the park.
- **US-007:** As a `Primary Park Manager`, I want to create and manage `Park Staff` accounts so that authorized personnel can validate tickets at the gate.
- **US-008:** As a `Primary Park Manager`, I want to monitor daily bookings and remaining capacity so that I can track park attendance.

### Park Staff
- **US-009:** As `Park Staff`, I want to scan a Customer's QR ticket at the gate so that I can verify their entry eligibility and prevent duplicate entry.

### Shop Owner
- **US-010:** As a `Shop Owner`, I want to register my shop for park approval so that I can operate inside the park under the fixed monthly fee model.
- **US-011:** As an approved `Shop Owner`, I want to manage my shop's park-facing profile so that visitors know what my shop offers and where it is located.

### Entertainment Center Operator
- **US-012:** As an `Entertainment Center Operator`, I want to register my entertainment center for park approval so that I can operate inside the park under the fixed monthly fee model.
- **US-013:** As an approved `Entertainment Center Operator`, I want to manage my entertainment center's park-facing profile so that visitors can discover my attractions.

### Super Admin
- **US-014:** As a `Super Admin`, I want to provision the single park and assign the `Primary Park Manager` so that the platform is ready for park operations.
- **US-015:** As a `Super Admin`, I want to manage platform-wide settings so that the system remains properly configured and governed.

---

## 4. Acceptance Criteria

- **AC-001 (Account-Required Booking — `FR-001, FR-004, US-001, BR-005`):**
  - **Given** an unauthenticated visitor attempts to book a ticket, **When** they proceed to confirm the booking, **Then** the system prompts them to sign in or register before creating a booking.
- **AC-002 (Booking Lifecycle & QR Issuance — `FR-010, FR-012, FR-014, FR-015, US-003, US-004`):**
  - **Given** an authenticated `Customer` submits a valid individual or group booking within remaining daily capacity, **When** the booking reaches its confirmed state *(per `UD-001`)*, **Then** unique non-guessable QR ticket token(s) are generated and visible in the Customer's account.
- **AC-003 (Customer Data Isolation — `FR-013, FR-015, NFR-002`):**
  - **Given** Customer A has an existing booking and QR ticket, **When** Customer B requests Customer A's booking or QR details, **Then** the server denies the request (`403 Forbidden` or `404 Not Found`).
- **AC-004 (Capacity Enforcement — `FR-008, FR-011, US-003, BR-004`):**
  - **Given** a date has `5` remaining visitor slots, **When** a Customer attempts to submit a group booking for `6` visitors, **Then** the system rejects the booking and displays an insufficient-capacity message without deducting capacity.
- **AC-005 (Concurrent Booking Protection — `NFR-001, EC-001`):**
  - **Given** a date has `2` remaining visitor slots and two Customers simultaneously submit bookings for `2` visitors each, **When** both requests are processed, **Then** at most one succeeds and the second fails with an insufficient-capacity error.
- **AC-006 (QR Validation & Duplicate Prevention — `FR-017, FR-018, FR-019, US-009, EC-002`):**
  - **Given** a confirmed QR ticket for today's date (`Asia/Dhaka`) has not been redeemed, **When** `Park Staff` scans it once, **Then** the ticket is marked redeemed and entry is approved.
  - **Given** the same QR ticket is scanned a second time (sequentially or concurrently), **When** `Park Staff` scans it, **Then** the system rejects entry with `Already Redeemed`.
- **AC-007 (Wrong-Date, Unconfirmed & Invalid QR Rejection — `FR-017, FR-019, EC-004`):**
  - **Given** a QR ticket is for a non-current date, belongs to an unconfirmed booking, or is an unknown/tampered token, **When** `Park Staff` scans it, **Then** the system rejects entry with the corresponding reason (`Wrong Date`, `Unconfirmed Booking`, or `Invalid Token`) and leaves state unchanged.
- **AC-008 (Operator Approval Gate & Isolation — `FR-021, FR-022, FR-023, US-006, US-010–US-013, BR-008, EC-006`):**
  - **Given** a `Shop Owner` or `Entertainment Center Operator` is in `Pending Approval` or rejected state, **When** they attempt to access business management routes, **Then** access is denied (`403 Forbidden`) until approved by the `Primary Park Manager`.
  - **Given** an approved operator, **When** they attempt to modify another operator's profile, **Then** the server denies the request (`403 Forbidden`).
- **AC-009 (Park Manager & Staff Security Boundaries — `FR-006, FR-007, FR-025, US-005, US-007, NFR-002`):**
  - **Given** an authenticated `Park Staff` user (or Customer/Operator), **When** they attempt to modify ticket pricing, daily capacity, or operator approvals, **Then** the server denies the request (`403 Forbidden`).
  - **Given** a `Park Staff` account is deactivated by the `Primary Park Manager`, **When** that staff user attempts to validate a QR ticket, **Then** access is denied.
- **AC-010 (Super Admin Boundary — `FR-027, US-014, US-015, NFR-002`):**
  - **Given** a non-`Super Admin` user attempts to access single-park provisioning or platform-wide settings, **When** the request is sent, **Then** the server denies the request (`403 Forbidden`).

---

## 5. Business Rules

- **BR-001 (Single-Park Scope):** The platform supports exactly one recreational park; multi-park listings and cross-park discovery are prohibited.
- **BR-002 (Currency & Market):** All monetary values and ticket prices are in `BDT` (`৳`) for operation in Bangladesh.
- **BR-003 (Ticket Categories):** Only general entry tickets (individual or group bookings) are supported in the MVP; VIP, Student, Family, and other special tiers are excluded.
- **BR-004 (Daily Capacity):** Capacity is enforced on a daily total visitor headcount basis; time-slot capacity is not part of the MVP.
- **BR-005 (Account-Based Booking):** Customers must have an account to book and manage tickets.
- **BR-006 (Entrance Revenue Ownership):** The `Primary Park Manager` receives `100%` of entrance-ticket revenue.
- **BR-007 (Operator Fee & Zero Commission):** `Shop Owners` and `Entertainment Center Operators` pay a fixed monthly fee and retain `100%` of their business revenue with `0%` platform commission and no automated split payouts.
- **BR-008 (Operator Approval Requirement):** Independent operators must be approved by the `Primary Park Manager` before accessing business management features.
- **BR-009 (Park Staff MVP Scope):** `Park Staff` permissions in the MVP are limited to QR ticket verification and entry validation.

---

## 6. Role-Based Permissions

| Capability / Resource | Customer | Park Staff | Shop Owner | Ent. Center Operator | Primary Park Manager | Super Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **PERM-001:** View park info & date availability | Yes | TBC | TBC | TBC | Yes | TBC |
| **PERM-002:** Create & view own bookings / QR | Yes | No | No | No | No | No |
| **PERM-003:** Scan & validate QR tickets at gate | No | Yes | No | No | Undecided (`UD-006`) | No |
| **PERM-004:** Configure ticket price & daily capacity | No | No | No | No | Yes | Undecided (`UD-006`) |
| **PERM-005:** Manage Park Staff accounts | No | No | No | No | Yes | No |
| **PERM-006:** Approve / reject independent operators | No | No | No | No | Yes | Undecided (`UD-006`) |
| **PERM-007:** Manage/view operator monthly fee status | No | No | Undecided (`UD-004`) | Undecided (`UD-004`) | Undecided (`UD-004`) | No |
| **PERM-008:** Manage own business profile (`UD-005`) | No | No | Approved Only | Approved Only | No | No |
| **PERM-009:** Provision single park & Primary Park Manager | No | No | No | No | No | Yes |
| **PERM-010:** Manage platform-wide system settings | No | No | No | No | No | Yes |

*Note: `TBC` (To Be Confirmed) indicates capabilities not explicitly defined for those roles in `PRODUCT_OVERVIEW.md`. `Undecided` items are governed by the corresponding entries in Section 9.*

---

## 7. Edge Cases & Failure Scenarios

- **EC-001 (Concurrent Capacity Race):** Two or more Customers submit bookings simultaneously for the last remaining daily capacity slots. *Required behavior:* Atomic transaction/locking ensures total reserved headcount never exceeds daily capacity; losing request(s) receive a clear capacity-exhausted error.
- **EC-002 (Concurrent Duplicate QR Scan):** Two `Park Staff` devices scan the same QR ticket at the exact same moment. *Required behavior:* Atomic redemption ensures only the first scan succeeds; the second scan immediately receives `Already Redeemed`.
- **EC-003 (Network Interruption During QR Scan):** `Park Staff` scans a ticket and experiences a connection drop before receiving the response. *Required behavior:* Rescanning must safely report whether the ticket was redeemed or remains valid, without double-counting headcount.
- **EC-004 (Tampered or Unknown QR Token):** A visitor presents a fabricated or corrupted QR code. *Required behavior:* System rejects it as `Invalid Token` without exposing internal booking details.
- **EC-005 (Unconfigured or Zero-Capacity Date):** A Customer selects a date with `0` remaining capacity or a date not yet opened by the `Primary Park Manager`. *Required behavior:* Booking submission is blocked and the date is shown as unavailable.
- **EC-006 (Unapproved / Suspended Operator Access):** A pending, rejected, or suspended `Shop Owner` or `Entertainment Center Operator` attempts to call or open management routes directly. *Required behavior:* Server-side RBAC rejects the request (`403 Forbidden`) and displays approval/status notice.
- **EC-007 (Abandoned / Expired Pending Booking):** If online payment is selected (`UD-001`), a Customer may abandon checkout after reserving capacity. *Required behavior:* Depends on `UD-001` (requires a defined hold timeout to release unconfirmed capacity).

---

## 8. MVP Scope & Out-of-Scope Features

### In Scope (MVP)
- Single recreational park profile and availability view (English UI, `BDT`).
- Customer account registration, login, booking history, and QR ticket access.
- General entry tickets supporting individual (`1`) and group (`>1`) bookings.
- Daily visitor capacity enforcement with concurrency protection.
- QR ticket generation and `Park Staff` gate validation with duplicate-entry prevention.
- `Shop Owner` and `Entertainment Center Operator` registration, `Primary Park Manager` approval workflow, and basic post-approval business profile management.
- `Primary Park Manager` controls (pricing, daily capacity, staff management, operator approvals, booking overview).
- `Super Admin` single-park and `Primary Park Manager` provisioning.

### Explicitly Out of Scope (Deferred / Excluded)
- Multi-park listings or public multi-vendor park marketplace.
- Special ticket tiers (VIP, Student, Family, age-based discounts).
- Time-slot-based entry capacity.
- Guest checkout without a Customer account.
- Automated split payouts or commission deductions on operator revenue.
- `Park Staff` walk-in POS ticket sales and advanced operational analytics/reports.
- Bangla language localization.
- Cancellation, refund, and rescheduling workflows *(pending `UD-002`)*.

---

## 9. Unresolved Business Decisions

The following decisions remain **undecided** and must be finalized by stakeholders before implementing the affected modules:

- **UD-001 (Payment Methods & Flow — Blocks Booking Checkout & Ticket Issuance):**
  - Will bookings require online payment (e.g., local Bangladesh gateways / MFS), allow pay-at-gate reservations, or support both?
  - Defines the exact trigger for QR ticket issuance and whether temporary capacity holds need an expiration timeout.
- **UD-002 (Cancellation, Refund & Rescheduling Policy — Blocks Post-Booking Changes):**
  - Are MVP bookings strictly non-refundable/non-changeable, or will a simple cancellation, refund, or date-rescheduling policy be supported?
- **UD-003 (Group Booking Rules — Blocks Group Checkout & QR Design):**
  - Are there minimum or maximum visitor limits for group bookings, and is pricing always `unit_price × quantity`?
  - Does a group booking generate one shared QR code (with headcount) or one QR code per visitor, and how is partial group arrival handled at the gate?
- **UD-004 (Monthly Operator Fee Management — Blocks Operator Billing Module):**
  - Is the fixed monthly fee settled off-platform (with manual status tracking by the `Primary Park Manager`) or invoiced/collected in-platform?
  - What access restrictions apply when a monthly fee is overdue (manual suspension vs. automated lock)?
- **UD-005 (Operator Management Workspace Scope — Blocks Operator Portal):**
  - Beyond a basic informational profile (name, description, location, hours), do `Shop Owners` and `Entertainment Center Operators` need item/ride catalogs, pricing displays, or promotions in the MVP?
- **UD-006 (Super Admin Override & Manager Gate Permissions — Blocks Final RBAC Polish):**
  - Should `Super Admin` have fallback override permissions for park-level operations, and should `Primary Park Manager` also have direct QR validation access?
