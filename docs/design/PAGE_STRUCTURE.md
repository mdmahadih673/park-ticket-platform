# Page Structure & Role Navigation

> **Source of Truth:** [UI_UX_SPECIFICATION.md](./UI_UX_SPECIFICATION.md) (Sections 2, 3 & 5)

## Route Groups & Pages
| Route Group | Role(s) | Routes & Main Sections |
| :--- | :--- | :--- |
| **`(auth)`** | Public / All | `/login`, `/register` (Customer registration + link to Operator onboarding) |
| **`(customer)`** | Public / `CUSTOMER` | `/` (Single-park hero, entry price in `BDT`, availability preview, approved operators directory), `/book` (Date picker, Individual/Group selector, capacity check, summary, payment step pending `UD-001`), `/my-bookings`, `/my-bookings/[id]` (`QrTicketCard`) |
| **`(staff)`** | Active `PARK_STAFF` | `/staff/gate` (Mobile-first camera QR scanner, manual token fallback, full-width validation outcome banner) |
| **`(operator)`** | `SHOP_OWNER`, `ENTERTAINMENT_OPERATOR` | `/operator` (Onboarding form & `Pending Approval` / `Rejected` status view), `/operator/profile` (Unlocked only when `APPROVED`) |
| **`(manager)`** | `PRIMARY_PARK_MANAGER` | `/manager` (Daily attendance & capacity overview), `/manager/capacity` (Entry price, date opening, daily capacity), `/manager/operators` (Approve/Reject/Suspend queue), `/manager/staff` (Create & activate/deactivate `Park Staff`) |
| **`(admin)`** | `SUPER_ADMIN` | `/admin/park` (Single-park provisioning), `/admin/manager` (`Primary Park Manager` assignment), `/admin/settings` (Platform-wide settings) |

## Responsive Breakpoints
- **Mobile (`< 640px`):** Single-column stack, sticky booking summary bar, full-width gate scanner, drawer navigation.
- **Tablet (`640px–1023px`):** 2-column grids, centered scanner card, collapsible sidebar.
- **Desktop (`>= 1024px`):** Persistent `240px` management sidebar, 2-column booking layout, full-width operational tables.
