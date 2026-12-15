# Business Model: Park Ticket & Management Platform

> **Authority:** This document is canonical for product and commercial model decisions alongside [PRODUCT_OVERVIEW.md](./PRODUCT_OVERVIEW.md). Requirement statements and the status of unresolved decisions are canonical in [REQUIREMENTS.md](../domain/REQUIREMENTS.md).

## 1. Platform Scope
- **Single-Park Platform:** Operates for **one recreational park** in Bangladesh (`BR-001`, `BR-002`). Multi-park listings and public marketplace discovery are out of scope.
- **Currency & Language:** All pricing and transactions are denominated in `BDT` (`৳`), with an English-first UI (`Asia/Dhaka`, `UTC+6`).

## 2. Revenue & Fee Structure
- **Entrance-Ticket Revenue (`BR-006`):** The **Primary Park Manager** receives **100%** of park entrance-ticket revenue.
- **Independent In-Park Operators (`BR-007`):**
  - **Shop Owners** and **Entertainment Center Operators** pay a **fixed monthly fee**.
  - The platform takes **0% commission** from independent operators' business revenue.
  - **No Automated Split Payouts:** Automated payment splitting is excluded; operators retain 100% of their own business revenue directly.
- **Operator Approval Gate (`BR-008`):** Independent operators must be approved by the **Primary Park Manager** before accessing business management features.

## 3. Unresolved Commercial Decisions
- **Payment Flow (`UD-001`):** Online payment (gateway/MFS) vs. pay-at-gate reservations is **undecided**.
- **Cancellations & Refunds (`UD-002`):** Cancellation, refund, and rescheduling policies are **undecided**.
- **Monthly Operator Fee Mechanics (`UD-004`):** Off-platform settlement with manual tracking vs. in-platform billing/invoicing and overdue access restrictions are **undecided**.
