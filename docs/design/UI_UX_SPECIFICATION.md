# UI/UX Specification: Park Ticket & Management Platform (Draft)

> **Status:** Draft — Pending Stakeholder Review and Approval  
> **Authority:** This document is canonical for UI/UX behavior and page-level interaction. Product scope is canonical in [PRODUCT_OVERVIEW.md](../product/PRODUCT_OVERVIEW.md); requirements are canonical in [REQUIREMENTS.md](../domain/REQUIREMENTS.md). Backend architecture does not override UI requirements.  
> **Scope Model:** Single-Park Management and Ticket Booking Platform *(Bangladesh, `BDT` `৳`, English UI, `Asia/Dhaka`)*

---

## 1. Design Principles & Visual Direction

### Core Design Principles
- **Single-Park Clarity:** The UI centers on one recreational park (`BR-001`)—no multi-park search bars, park comparison cards, or marketplace filters.
- **Mobile-First for Visitors & Gate Staff (`NFR-007`):** Customer ticket access and `Park Staff` QR scanning must work effortlessly one-handed on smartphones in bright outdoor lighting.
- **Accessible by Default:** WCAG 2.1 AA color contrast (`>= 4.5:1` for text), visible keyboard focus rings, semantic HTML landmarks, ARIA labels on icon buttons/QR scanners, and minimum `44×44px` touch targets.
- **Unambiguous State & Currency Feedback (`NFR-006`):** All prices display in `BDT` (`৳`) with tabular numerals; all visit dates evaluate against `Asia/Dhaka` (`UTC+6`).
- **Strict Role Scoping (`NFR-002`):** Users only see navigation and actions permitted for their role and approval/active status.

### Visual Direction
- **Palette:**
  - **Primary (Park / Nature):** Deep Emerald (`#0F766E`) for primary actions, active navigation, and brand accents.
  - **Secondary / CTA Highlight:** Warm Amber (`#D97706`) for high-visibility booking CTAs.
  - **Neutrals:** Clean light background (`#F8FAFC`), white cards (`#FFFFFF`), slate borders (`#E2E8F0`), dark slate text (`#0F172A` / `#475569`).
  - **Semantic Statuses:** Success/Valid (`#15803D`), Warning/Pending (`#B45309`), Error/Rejected/Invalid (`#B91C1C`), Info (`#0369A1`).
- **Typography:** Clean sans-serif (`Inter` / system-ui) with `font-variant-numeric: tabular-nums` on prices, headcounts, and timestamps.

---

## 2. Role-Based Navigation & Dashboards (All 6 Roles)

| Role | Primary Navigation Items | Default Landing / Dashboard |
| :--- | :--- | :--- |
| **Customer** | `Park Overview`, `Book Tickets`, `My Bookings`, `Account / Logout` | **Park Overview & Availability:** Park summary, general entry price (`BDT`), date availability preview, and primary `Book Tickets` CTA. |
| **Park Staff** | `Gate Scanner`, `Account / Logout` | **Gate Validation Console:** Distraction-free mobile-first camera QR scanner + manual token input (`FR-016`, `BR-009`). |
| **Shop Owner** | `Onboarding Status` / `Business Profile` *(unlocked post-approval)*, `Account / Logout` | **Pending Gate / Profile Workspace:** Shows `Pending Approval` banner until approved (`FR-021`); post-approval shows park-facing shop profile editor (`FR-023`). |
| **Entertainment Center Operator** | `Onboarding Status` / `Business Profile` *(unlocked post-approval)*, `Account / Logout` | **Pending Gate / Profile Workspace:** Same approval-gated pattern as `Shop Owner`, tailored to entertainment center details (`FR-021`, `FR-023`). |
| **Primary Park Manager** | `Overview`, `Pricing & Capacity`, `Operator Approvals`, `Park Staff`, `Account / Logout` | **Park Operations Dashboard:** Today's reserved headcount vs. daily capacity, upcoming open dates, pending operator approvals count, and quick links (`FR-026`). |
| **Super Admin** | `Park Provisioning`, `Park Manager`, `Platform Settings`, `Account / Logout` | **Platform Governance Dashboard:** Single-park provisioning status, assigned `Primary Park Manager` summary, and system settings (`FR-027`). |

*Note on Unresolved Permissions:* Conditional items—such as `Primary Park Manager` direct QR scanning (`UD-006`), `Super Admin` overrides (`UD-006`), in-platform operator fee tracking (`UD-004`), and extended operator catalogs (`UD-005`)—are omitted from default navigation until finalized.

---

## 3. Required Pages & Main Sections

### 3.1 Public & Auth `(auth)` / `(customer)`
- **Login & Registration (`/login`, `/register`):** Role-appropriate sign-in, Customer account registration, and separate Operator onboarding registration link (`FR-001`, `FR-020`).
- **Park Overview (`/`)**:
  - Hero banner with park name, description, and operating hours.
  - General entry ticket price (`BDT`) and "Individual or Group Booking" indicator (`BR-003`).
  - Date availability preview and `Book Tickets` CTA.
  - Approved in-park Shops & Entertainment Centers directory *(informational view, subject to `UD-005`)*.
- **Ticket Booking (`/book`):** Date selector (`DateAvailabilityPicker`), Individual vs. Group selector, live remaining capacity indicator, `BookingSummaryCard`, and checkout/confirmation step (`UD-001`).
- **My Bookings & QR Tickets (`/my-bookings`, `/my-bookings/[id]`):** Upcoming & past bookings list, booking lifecycle status badge, and high-contrast `QrTicketCard` for gate presentation (`FR-013`, `FR-015`).

### 3.2 Park Staff `(staff)`
- **Gate Validation Console (`/staff/gate`):**
  - Camera QR scanner viewport (`QrScannerPanel`) with torch/camera toggle and manual token entry fallback.
  - Instant full-width validation result card (`Entry Approved`, `Idempotent Retry`, or specific rejection reason + `redeemed_at` timestamp).
  - Deactivated staff accounts are blocked at login/route guard (`FR-025`, `AC-009`).

### 3.3 Independent Operators `(operator)`
- **Operator Onboarding & Status (`/operator`):** Registration form (`FR-020`) or `Pending Approval` / `Rejected` status screen (`FR-021`).
- **Business Profile Workspace (`/operator/profile`):** Accessible only when `APPROVED` (`AC-008`); form for business name, category, description, in-park location, and operating hours (`FR-023`). *(Fee status & catalog extensions deferred to `UD-004`, `UD-005`.)*

### 3.4 Primary Park Manager `(manager)`
- **Operations Overview (`/manager`):** Daily attendance/reserved headcount summary, remaining capacity per open date, and pending operator alerts (`FR-026`).
- **Pricing & Daily Capacity (`/manager/capacity`):** General entry unit price (`BDT`) editor (`FR-006`), date-opening controls (`EC-005`), and daily headcount capacity editor (`FR-007`).
- **Operator Approvals (`/manager/operators`):** Pending applications queue with Approve/Reject actions (`FR-022`), plus active/suspended operator list.
- **Park Staff Management (`/manager/staff`):** Create `Park Staff` accounts and toggle Active/Deactivated status (`FR-025`).

### 3.5 Super Admin `(admin)`
- **Single-Park Provisioning (`/admin/park`):** Initialize/configure the single park record (`FR-027`).
- **Primary Park Manager Assignment (`/admin/manager`):** Create/assign the `Primary Park Manager` account (`FR-027`).
- **Platform Settings (`/admin/settings`):** System-wide configuration (`PERM-010`).

---

## 4. Customer Booking & Ticket Flow

```mermaid
flowchart LR
    A["1. Park Overview & Date Check"] --> B{"Authenticated?"}
    B -- "No" --> C["Login / Register (FR-004)"]
    C --> D["2. Select Open Date & Booking Type"]
    B -- "Yes" --> D
    D --> E["3. Capacity Check & Reservation"]
    E -- "Closed / Full" --> D
    E -- "Reserved" --> F["4. Payment Step (Pending UD-001)"]
    F --> G["5. Confirmed & QR Ticket Issued"]
```

1. **Park & Date Discovery:** Customer views park details and selects an **opened** visit date (`Asia/Dhaka`). Unconfigured/closed dates (`EC-005`) and `0`-capacity dates are visually disabled.
2. **Account Gate (`FR-004`, `AC-001`):** If unauthenticated, clicking `Continue to Book` routes the user to `/login` or `/register` and returns them to `/book` after authentication.
3. **Individual vs. Group Selection (`FR-010`):**
   - Customer chooses **Individual (`1` visitor)** or **Group (`> 1` visitors)** and enters headcount.
   - Real-time total displays `unit_price × quantity` in `BDT` *(subject to `UD-003` pricing rules)*.
4. **Booking & Payment Step (`FR-012`, `UD-001`):**
   - Submitting reserves capacity atomically (`NFR-001`).
   - Payment UI renders the finalized `UD-001` flow (online gateway/MFS vs. pay-at-gate confirmation) without assuming an undecided method.
5. **Confirmation & QR Access (`FR-014`, `FR-015`):**
   - Once `CONFIRMED`, Customer views the booking confirmation and `QrTicketCard` inside `/my-bookings`. *(Single shared QR vs. per-visitor QR cards adapt to `UD-003`.)*

---

## 5. Responsive Layouts (Mobile, Tablet, Desktop)

| Viewport | Customer Booking & Tickets | Park Staff Gate Console | Manager / Operator / Admin |
| :--- | :--- | :--- | :--- |
| **Mobile (`< 640px`)** | Single-column stack; sticky bottom `Book / Total BDT` bar; full-width QR card with brightness-friendly high-contrast frame. | Full-width camera viewfinder (`1:1`), large manual-input toggle, full-screen semantic result banner (`Approved` / `Rejected`). | Hamburger drawer navigation; stacked KPI cards; horizontal-scroll or card-list tables. |
| **Tablet (`640px–1023px`)** | Single or 2-column form + summary; 2-column booking history grid. | Centered scanner card (`max-width: 480px`) with side/bottom scan result panel. | Collapsible sidebar drawer; 2-column KPI grid; responsive data tables. |
| **Desktop (`>= 1024px`)** | 2-column booking layout (left: date & visitor form; right: sticky `BookingSummaryCard`); multi-column booking cards. | Centered scanner + side-by-side validation result card (for tablet/desktop gate kiosks). | Persistent left sidebar (`240px`); 3–4 column KPI overview; full-width management tables with inline actions. |

---

## 6. Reusable UI Components

- **`AppShell`:** Role-aware header/sidebar layout with responsive drawer and logout action.
- **`StatusBadge`:** Consistent pill badges for Booking (`Pending`, `Confirmed`), Operator (`Pending Approval`, `Approved`, `Rejected`, `Suspended`), Date (`Open`, `Closed`, `Full`), and Ticket (`Valid`, `Redeemed`).
- **`MoneyDisplay`:** Formats amounts consistently as `৳ 1,200` (`BDT`) with tabular numerals.
- **`DateAvailabilityPicker`:** Calendar/date selector bound to `Asia/Dhaka` that disables unconfigured, past, and `0`-capacity dates (`EC-005`).
- **`BookingSummaryCard`:** Displays selected date, Individual/Group type, visitor count, unit price, and total `BDT`.
- **`QrTicketCard`:** High-contrast QR code container with booking reference, visit date, visitor count, and status badge (no internal DB IDs exposed).
- **`QrScannerPanel`:** Camera QR reader + manual token input + client-generated `scan_attempt_id` for safe network-drop retries (`EC-003`).
- **`ConfirmationModal`:** Accessible dialog for destructive or state-changing actions (e.g., rejecting an operator, deactivating staff, reducing capacity).
- **`StateFeedback` (`LoadingSkeleton`, `EmptyState`, `ErrorBanner`, `SuccessToast`):** Standardized feedback primitives.

---

## 7. Loading, Empty, Error & Success States

| State Type | Key Scenarios & Expected UI Behavior |
| :--- | :--- |
| **Loading** | - **Availability / Dashboards:** Skeleton placeholders matching card/table layout.<br>- **Booking Submit / Operator Approval:** Button spinner + disabled state to prevent double submission.<br>- **QR Validation:** Immediate "Verifying ticket..." overlay on scanner until server responds. |
| **Empty** | - **Customer `My Bookings`:** Friendly prompt ("No bookings yet") with `Book Tickets` CTA.<br>- **Available Dates:** Clear notice ("No visit dates are currently open for booking") when manager has not opened dates.<br>- **Manager Approvals / Staff:** Clear empty-queue state ("No pending operator applications"). |
| **Error** | - **`409 DATE_NOT_AVAILABLE` / `CAPACITY_EXCEEDED`:** Inline alert on booking form showing remaining slots so Customer can adjust date or headcount (`AC-004`, `AC-005`).<br>- **Gate Rejection (`404 Invalid Token`, `409 Wrong Date`, `409 Unconfirmed Booking`, `409 Already Redeemed`):** High-contrast red result card stating the exact reason (and `redeemed_at` timestamp for `Already Redeemed`).<br>- **Network Drop During Scan (`EC-003`):** Retry button re-submitting the same `scan_attempt_id` safely without double-counting.<br>- **`403 Pending Approval` / `403 Forbidden`:** Clear status/permission notice with safe navigation back to allowed home. |
| **Success** | - **Booking Confirmed:** Confirmation banner + direct link to `QrTicketCard` in `/my-bookings`.<br>- **Gate Entry Approved (`200`):** High-contrast green card ("Entry Approved" or "Entry Approved — Idempotent Retry") with visitor count and quick "Scan Next" reset.<br>- **Manager / Operator Actions:** Non-blocking success toast ("Operator Approved", "Daily Capacity Updated", "Profile Saved"). |
