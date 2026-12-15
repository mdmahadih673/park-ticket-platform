# Product Overview: Park Ticket & Management Platform (Draft)

> **Status:** Draft — Pending Stakeholder Review and Approval  
> **Phase:** Phase 1 — Product Discovery  
> **Scope Model:** Single-Park Management and Ticket Booking Platform with Independent In-Park Business Operators *(Not a multi-park marketplace)*

---

## 1. Product Vision & Objectives

### Vision
Provide a unified, reliable digital platform for a single recreational park in Bangladesh to manage daily visitor entry, streamline gate operations, and coordinate independent on-site businesses (shops and entertainment centers) under one operational roof.

### Objectives
- **Digitize Park Entry:** Replace manual or fragmented entry ticketing with account-based online booking and QR-code gate validation.
- **Prevent Overbooking:** Enforce daily visitor capacity limits to maintain park safety, comfort, and operational control.
- **Enable Independent In-Park Operators:** Allow independent Shop Owners and Entertainment Center Operators to onboard (subject to Primary Park Manager approval) and manage their on-site business presence without platform revenue commissions.
- **Simplify Gate Operations:** Equip Park Staff with fast, focused QR ticket verification and entry validation tools.
- **Establish a Localized Foundation:** Launch in Bangladesh using BDT (`৳`) with an English-first UI, structured to support future enhancements such as Bangla localization and expanded operational tooling.

---

## 2. Target Users & User Roles

The platform serves six distinct roles with clear boundaries between park management, gate staff, independent operators, customers, and platform administration:

| Role | Description | Key Needs |
| :--- | :--- | :--- |
| **Customer** | Visitors purchasing general admission tickets for themselves or a group. | Discover park details, book individual or group tickets for a chosen date, manage bookings via an account, and present QR tickets at the gate. |
| **Primary Park Manager** | The operator/owner of the single park. | Configure park details and daily visitor capacity, receive all entrance-ticket revenue, oversee Park Staff, and review/approve Shop Owners and Entertainment Center Operators. |
| **Park Staff** | On-site gate and entry personnel. | Quickly scan and validate customer QR tickets at entry points to prevent duplicate or invalid entries. |
| **Shop Owner** | Independent business operator running a retail/food shop inside the park. | Register for onboarding, obtain Primary Park Manager approval, and access business management features while retaining 100% of shop revenue (paying a fixed monthly fee). |
| **Entertainment Center Operator** | Independent business operator running rides, games, or entertainment attractions inside the park. | Register for onboarding, obtain Primary Park Manager approval, and access business management features while retaining 100% of their business revenue (paying a fixed monthly fee). |
| **Super Admin** | Platform-level system administrator. | Provision the single-park instance and Primary Park Manager account, manage system-wide configuration, and maintain platform-level governance. |

### Role Responsibility Boundary: Super Admin vs. Primary Park Manager
- **Super Admin (Platform-Level):** Owns initial platform provisioning (creating/configuring the single park record and assigning the Primary Park Manager), system-wide technical configuration, and top-level administrative governance. Does **not** run daily park operations.
- **Primary Park Manager (Park-Level):** Owns all day-to-day park operations—configuring general entry pricing and daily visitor capacity, managing Park Staff accounts, reviewing/approving Shop Owners and Entertainment Center Operators, and receiving entrance-ticket revenue.
- *Undecided:* Whether Super Admin holds fallback override permissions on park-level actions (e.g., operator approval or capacity adjustments) in exceptional cases.

---

## 3. Core Business Model & Revenue Structure

- **Single-Park Model:** The platform operates for **one recreational park** supporting general recreational activities. Multi-park listings and public marketplace discovery across multiple parks are out of scope.
- **Entrance-Ticket Revenue:** The **Primary Park Manager** receives **100% of entrance-ticket revenue**.
- **Independent Operator Fee Model:** **Shop Owners** and **Entertainment Center Operators** pay a **fixed monthly fee** to operate on the platform/park.
- **Zero Revenue Commission:** The platform does **not** take any percentage commission from Shop Owners' or Entertainment Center Operators' business revenue.
- **No Automated Split Payouts:** Automated payment splitting is not required. Ticket revenue belongs to the Primary Park Manager, and independent business operators retain their own business revenue directly.
- **Operator Fee Management:** Shop Owners and Entertainment Center Operators pay a **fixed monthly fee** with zero commission on their business revenue. Whether the platform only tracks fee status (with off-platform settlement) or supports in-platform invoicing/billing—and how overdue fees affect operator access—remains **undecided**.
- **Vendor Approval Gate:** Shop Owners and Entertainment Center Operators must be **approved by the Primary Park Manager** before gaining access to their business management features.

---

## 4. MVP Scope & Future Features

### MVP Scope (Phase 1 Target)
- **Customer Account & Authentication:** Account-based registration and login required for booking so customers can store, view, and manage their tickets.
- **Park Information & Booking:** Single-park overview, date selection, and **general entry tickets** in **BDT** supporting:
  - **Individual Booking:** A booking for a single visitor (quantity = 1 general entry ticket).
  - **Group Booking:** A single booking covering multiple visitors (quantity > 1 general entry tickets) under one customer account/reservation. *(Pricing parity/discounts, min/max group size, and single-QR vs. per-visitor-QR issuance are undecided.)*
- **Daily Capacity Management:** Daily visitor cap enforcement based on total visitor headcount (across all individual and group bookings) to prevent overbooking, with concurrency-safe capacity checks during booking.
- **Booking, Payment & Ticket Lifecycle:**
  1. **Booking:** Customer selects a visit date and visitor count; system validates and reserves against remaining daily capacity.
  2. **Payment:** Settlement of the booking amount *(flow undecided: online payment vs. pay-at-gate)*.
  3. **Ticket Issuance:** Generation of active QR ticket(s) once the booking reaches its confirmed state (exact trigger depends on the finalized payment flow).
- **Gate Entry Validation (Park Staff):** Unique, non-guessable QR ticket scanning and entry validation. Validation checks ticket authenticity, visit date match, active booking status, and unused entry status, then atomically marks the ticket (or headcount) as redeemed to block duplicate entry attempts.
- **Operator Onboarding & Approval:** Registration flow for Shop Owners and Entertainment Center Operators, with an approval workflow controlled by the Primary Park Manager before business management features unlock.
- **Operator Business Management (Post-Approval):** Proposed baseline includes managing the operator's park-facing business profile (name, category, description, in-park location, operating hours). *Unknowns:* Whether operators can manage item/ride catalogs, pricing, or on-platform offers in the MVP.
- **Primary Park Manager Controls:** Management of park settings, daily capacity limits, ticket configurations, Park Staff accounts, and operator approvals.
- **Language & Currency:** English UI and BDT (`৳`) currency.

*Explicitly Excluded from MVP:*
- Multi-park listings or public multi-vendor park marketplace.
- Special ticket categories (e.g., VIP, Student, Family, or tiered age/discount tickets).
- Time-slot-based entry capacity.
- Automated split payouts.
- Guest checkout without a customer account.
- Walk-in POS ticket sales and advanced analytics/reporting for Park Staff.

### Future / Post-MVP Features
- **Bangla Language Support:** Localized Bangla UI alongside English.
- **Time-Slot Capacity Management:** Granular entry windows (e.g., morning/afternoon/hourly slots) in addition to daily caps.
- **Park Staff Walk-In Sales & Reporting:** On-site ticket issuance for walk-up visitors and advanced attendance/operational reports.
- **Cancellation, Refund & Rescheduling Policy:** Platform-level cancellation, refund, and date-rescheduling workflows (pending final business rules).
- **Expanded Ticket Categories:** Potential future support for specialized ticket tiers if needed later.

---

## 5. Core User Journeys

### 5.1 Customer: Account-Based Ticket Booking & Entry
1. Customer visits the platform and views the recreational park's information and available dates.
2. Customer signs in or creates a customer account.
3. Customer selects a visit date (validated against remaining daily visitor capacity) and chooses an **individual** or **group** general entry booking.
4. Customer completes the booking *(payment method/flow to be finalized before booking implementation)*.
5. System issues a booking confirmation and QR ticket(s) accessible in the customer's account.
6. At the park gate, the customer presents the QR ticket for Park Staff verification.

### 5.2 Park Staff: Gate Ticket Verification
1. Park Staff logs into the staff interface at the park entrance.
2. Staff scans or enters the customer's QR ticket.
3. System verifies ticket authenticity, visit date, and usage status, then marks the ticket as redeemed/checked in (or rejects invalid/duplicate/wrong-date tickets).

### 5.3 Shop Owner / Entertainment Center Operator: Onboarding & Management
1. Operator registers an account and submits their business details (Shop Owner or Entertainment Center Operator) for the park.
2. Account remains in a pending state until reviewed.
3. Primary Park Manager reviews and approves the operator.
4. Once approved, the operator gains access to their business management features and operates under the fixed monthly fee arrangement.

### 5.4 Primary Park Manager: Park & Operator Oversight
1. Primary Park Manager logs into the management dashboard.
2. Configures daily visitor capacity and general entry ticket pricing (BDT).
3. Reviews pending Shop Owner and Entertainment Center Operator applications and approves or rejects them.
4. Manages Park Staff access and monitors daily bookings/attendance against capacity.

---

## 6. Business Assumptions & Constraints

### Assumptions
- The platform serves a **single physical recreational park** at launch; all tickets, capacity limits, and independent operators belong to this single park.
- Customers have access to a smartphone or printed QR code to present tickets at the park gate.
- Independent Shop Owners and Entertainment Center Operators handle their own customer transactions and retain their own revenue outside of any automated platform split.
- Fixed monthly fee collection from independent operators can be tracked or managed without per-transaction commission calculation.

### Constraints
- **Launch Market & Currency:** Bangladesh only; all pricing and transactions are denominated in **BDT**.
- **Language:** English is the primary UI language for the MVP.
- **No Multi-Park Architecture:** Architecture and UX must not assume or expose multi-park marketplace browsing in the MVP.
- **No Special Ticket Tiers:** Standard ticketing is restricted to general entry (individual or group) in the MVP.
- **Account Requirement:** Booking requires a customer account; guest checkout is not part of the MVP.
- **Concurrency & Oversell Prevention:** Concurrent bookings for the same visit date must not exceed the configured daily visitor capacity; capacity checks and reservations must be atomic.
- **Single-Use / Atomic Gate Redemption:** Gate validation must atomically record ticket redemption so concurrent or repeated scans of the same QR code cannot grant duplicate entry.

---

## 7. Unresolved Business Decisions

The following items are **intentionally left undecided** and must be resolved before their corresponding implementation phases:

1. **Payment Methods & Flow *(Undecided)*:**
   - Whether bookings require online payment (e.g., local gateways / MFS in Bangladesh), support pay-at-gate reservations, or offer both.
   - Determines the exact trigger for **Ticket Issuance** and whether pending online-payment bookings require a temporary capacity hold/expiration timeout.
2. **Cancellation, Refund & Rescheduling Policies *(Undecided)*:**
   - Whether bookings are non-refundable in the MVP or if a simple platform-level cancellation, refund, and date-rescheduling policy will be introduced (including how cancelled bookings release daily capacity).
3. **Group Booking Rules *(Undecided)*:**
   - Whether group bookings use the standard per-ticket price or have any minimum/maximum visitor limits.
   - Whether a group booking issues one shared QR code (with headcount) or individual QR codes per visitor, and how partial group arrival is handled at the gate.
4. **Monthly Operator Fee Management *(Undecided)*:**
   - Whether the fixed monthly fee for Shop Owners and Entertainment Center Operators is settled off-platform (with manual status tracking by the Primary Park Manager) or invoiced/collected in-platform.
   - What access restrictions apply if a monthly fee is overdue (e.g., manual suspension vs. automated lock).
5. **Operator Management Workspace Scope *(Undecided)*:**
   - Exact MVP capabilities for approved Shop Owners and Entertainment Center Operators beyond a basic informational profile (e.g., whether product/ride menus, pricing, or promotions are included, and confirmation that all customer-to-operator transactions remain off-platform).
6. **Super Admin vs. Primary Park Manager Override Rules *(Undecided)*:**
   - Whether Super Admin has fallback/override permissions for park-level operations (such as operator approvals or capacity changes) in exceptional cases.
