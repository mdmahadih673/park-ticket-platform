# Design System: Park Ticket & Management Platform

> **Source of Truth:** [UI_UX_SPECIFICATION.md](./UI_UX_SPECIFICATION.md), [frontend/components.json](../../frontend/components.json)

## 1. UI Stack & Primitives
- **Framework & Styling:** Next.js `16.5.1` (App Router), Tailwind CSS 4 (`frontend/src/app/globals.css`), shadcn/ui (`base-nova` style), Base UI (`@base-ui/react`), Lucide (`lucide-react`).

## 2. Color Tokens
- **Primary (Park / Nature):** Deep Emerald `#0F766E` (`--primary`)
- **Secondary / Booking CTA Accent:** Warm Amber `#D97706`
- **Background & Surfaces:** `#F8FAFC` (`--background`), `#FFFFFF` (`--card`), `#E2E8F0` (`--border`)
- **Typography Colors:** `#0F172A` (`--foreground`), `#475569` (`--muted-foreground`)
- **Semantic Statuses:**
  - Success / Valid / Approved: `#15803D`
  - Warning / Pending: `#B45309`
  - Error / Rejected / Invalid: `#B91C1C` (`--destructive`)
  - Info: `#0369A1`

## 3. Typography, Currency & Accessibility
- **Font Family:** Sans-serif (`Inter` / system-ui) with `font-variant-numeric: tabular-nums` on `BDT` (`৳`) amounts, headcounts, and timestamps.
- **Accessibility:** WCAG 2.1 AA contrast (`>= 4.5:1`), visible focus rings (`--ring: #0F766E`), semantic landmarks, and minimum `44×44px` touch targets for mobile and gate scanner controls (`NFR-007`).

## 4. Reusable Components Inventory
- `AppShell`, `StatusBadge`, `MoneyDisplay` (`frontend/src/shared/utils/format.ts`), `DateAvailabilityPicker`, `BookingSummaryCard`, `QrTicketCard`, `QrScannerPanel`, `ConfirmationModal`, `StateFeedback` (`LoadingSkeleton`, `EmptyState`, `ErrorBanner`, `SuccessToast`).
