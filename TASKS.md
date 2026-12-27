# Incremental Development Tasks

## Execution rules

- This is an execution checklist, not a replacement for product, domain, design, API, or backend source documents. Resolve conflicts in their canonical locations before implementing dependent work.
- Root `PRD.md` and `RULES.md` were not present during inspection. Until supplied or reconciled, follow `AGENTS.md` and the canonical documents in `docs/` and `PHASES.md`.
- `UD-001`–`UD-006` remain unresolved in the checked-in product/domain documents. Do not guess payment/hold/ticket triggers, cancellations/refunds/rescheduling, group/QR policy, operator fee settlement, operator workspace scope, or Manager/Super Admin overrides. Mark dependent tasks BLOCKED and continue only with independent work.
- Owner-confirmed Additional Manager permission, independent Shop/Entertainment Center, per-business fee, and notification rules from the project conversation must first be reconciled into canonical documentation before those workflows are implemented.
- Complete one task at a time. Run its listed checks, update its status, then make one task-specific commit and push. Never include unrelated pre-existing working-tree changes. Do not deploy without authorization. For every frontend task, verify the implemented UI in a browser at desktop and mobile viewports, and run lint, typecheck, and production build before committing.
- Statuses: `PENDING`, `IN PROGRESS`, `COMPLETED`, `BLOCKED`.

## 1. Frontend design improvements

| ID | Task / objective | Likely files | Dependencies | Completion criteria | Testing requirements | Status |
|---|---|---|---|---|---|---|
| T001 | Add a visible-on-focus skip link that moves keyboard users to the homepage main content. | `frontend/src/app/page.tsx`, `frontend/src/app/globals.css` | None | Skip link is first in page tab order, appears on focus, and moves focus to the main content heading. | Frontend lint and typecheck; manually verify keyboard focus and target. | COMPLETED |
| T002 | Compare the implemented homepage colors and type with the canonical design tokens and correct only documented mismatches. | `frontend/src/app/globals.css`, `docs/design/DESIGN_SYSTEM.md` (read only) | T001 | Homepage uses the documented tokens without adding a new palette. | Lint, typecheck, build; inspect contrast against documented guidance. | COMPLETED |
| T003 | Consolidate homepage colors into semantic tokens and correct the amber booking CTA text contrast. | `frontend/src/app/globals.css` | T002 | Repeated colors use semantic variables; booking CTA text meets documented WCAG AA contrast. | Lint, typecheck, build; calculate CTA contrast and inspect visual state. | COMPLETED |
| T004 | Align homepage heading and body sizing with the documented type scale and approved fonts. | `frontend/src/app/layout.tsx`, `frontend/src/app/globals.css` | T002 | Homepage uses documented Barlow/Noto Sans Bengali fonts and responsive type scale. | Lint, typecheck, build; check mobile and desktop typography. | COMPLETED |
| T005 | Check visible interactive states on homepage links and menu against design-system guidance. | `frontend/src/app/globals.css`, `frontend/src/app/page.tsx` | T001, T003 | Hover and focus states are consistent and do not rely on color alone where guidance requires otherwise. | Lint, typecheck, build; inspect keyboard focus and hover CSS states. | COMPLETED |

## 2. Responsive UI and accessibility

| ID | Task / objective | Likely files | Dependencies | Completion criteria | Testing requirements | Status |
|---|---|---|---|---|---|---|
| T006 | Verify header navigation at the documented mobile and tablet breakpoints and fix clipping only. | `frontend/src/app/globals.css`, `frontend/src/app/page.tsx` | T001 | All current header controls remain reachable without horizontal overflow. | Lint, typecheck, build; viewport checks at mobile/tablet/desktop. | COMPLETED |
| T007 | Verify hero copy and CTA wrapping at narrow widths. | `frontend/src/app/globals.css` | T006 | Text and actions fit without overlap or clipped controls. | Lint, typecheck, build; narrow and wide viewport checks. | COMPLETED |
| T008 | Verify hero image crop and photo credit placement across responsive sizes. | `frontend/src/app/globals.css`, `frontend/src/app/page.tsx` | T006 | Subject remains legible and the credit remains visible and usable. | Lint, typecheck, build; viewport and contrast spot check. | COMPLETED |
| T009 | Audit homepage landmark, heading, link, and image alternatives for semantic accessibility. | `frontend/src/app/page.tsx` | T001 | Each element has an appropriate role/name and heading hierarchy. | Lint, typecheck; inspect accessibility tree or browser semantics. | COMPLETED |
| T010 | Verify reduced-motion behavior covers all homepage animations and transitions. | `frontend/src/app/globals.css` | T005 | Reduced-motion users receive no nonessential motion. | Lint, typecheck, build; inspect emulated reduced-motion mode. | COMPLETED |

## 3. Frontend functionality

| ID | Task / objective | Likely files | Dependencies | Completion criteria | Testing requirements | Status |
|---|---|---|---|---|---|---|
| T011 | Inventory homepage links against implemented routes and approved page structure. | `frontend/src/app/page.tsx`, `docs/design/PAGE_STRUCTURE.md` (read only) | T006 | A route/anchor gap list is recorded in this task; no fake destinations are added. | Lint, typecheck; click-check current links. | COMPLETED |
| T012 | Make the mobile navigation disclosure keyboard-operable and announce its state. | `frontend/src/app/page.tsx`, `frontend/src/app/globals.css` | T011 | Native disclosure remains usable with keyboard and has a clear accessible name/state. | Lint, typecheck, build; keyboard check. | COMPLETED |
| T013 | Add shared frontend loading, empty, and error presentation primitives only where documented pages need them. | `frontend/src/components/`, `frontend/src/app/` | T011; approved page contract | Reusable primitives render accessible status text and do not fabricate data. | Lint, typecheck, build; component state checks. | COMPLETED |
| T014 | Implement the approved public park information page content using the existing single-park contract. | `frontend/src/app/`, `frontend/src/components/` | T011, T023; API path aligned with `docs/api/PARK_API.md` | Page shows only available approved park information and clear loading/error states. | Lint, typecheck, build; verify API states without invented content. | BLOCKED |
| T015 | Add public booking entry navigation only after the booking route and its decisions are approved. | `frontend/src/app/`, `frontend/src/lib/` | T014; `/book` route implemented; UD-001 and required booking rules resolved | CTA enters a real documented route; no placeholder booking behavior. | Lint, typecheck, build; route and state checks. | BLOCKED |

## 4. Backend setup and APIs

| ID | Task / objective | Likely files | Dependencies | Completion criteria | Testing requirements | Status |
|---|---|---|---|---|---|---|
| T016 | Reconcile backend entrypoints, local port, proxy target, and deployment settings with canonical backend docs. | `backend/src/server.ts`, `backend/api/index.ts`, `backend/vercel.json`, frontend proxy, `docs/backend/DEPLOYMENT.md` | None | One documented local entry and deployment path work without changing the approved topology. | Backend typecheck/build; start only with safe non-production config. | COMPLETED |
| T017 | Ensure environment parsing rejects missing or malformed required backend settings without revealing values. | `backend/src/config/env.ts`, backend tests | T016 | Invalid configuration fails safely and diagnostics omit secrets. | Backend typecheck/build; missing/invalid env checks. | COMPLETED |
| T018 | Verify Mongo connection lifecycle and cleanup for the long-running server and serverless entrypoint. | `backend/src/config/db.ts`, `backend/src/server.ts`, `backend/api/index.ts` | T016–T017 | Both entrypoints use backend-owned connection handling consistent with docs. | Backend typecheck/build; isolated connection lifecycle test. | COMPLETED |
| T019 | Wire the standard error handler and not-found behavior through the Express app. | `backend/src/app.ts`, `backend/src/middleware/errorHandler.ts`, `docs/backend/ERROR_HANDLING.md` (read only) | T016 | All errors use the documented envelope without leaking stack/secrets. | Backend typecheck/build; HTTP error cases. | COMPLETED |
| T020 | Add a small API health/readiness response that reports service state without secret or database details. | `backend/src/app.ts`, backend API tests | T016–T019 | Health behavior matches deployment needs and does not expose internals. | Backend typecheck/build; HTTP status/body checks. | COMPLETED |

## 5. Database integration

| ID | Task / objective | Likely files | Dependencies | Completion criteria | Testing requirements | Status |
|---|---|---|---|---|---|---|
| T021 | Reconcile collection ownership and field names between backend data docs and API contracts. | `docs/backend/DATABASE_DESIGN.md`, relevant `docs/api/*` | T016; documentation approval | Conflicts are corrected in canonical docs before persistence work. | Markdown link check; review cross-references. | BLOCKED |
| T022 | Add a non-production MongoDB bootstrap/check command following documented safeguards. | `backend/src/config/`, package scripts, `docs/backend/MONGODB_BOOTSTRAP.md` (read only) | T018, T021 | Bootstrap targets an explicitly configured development/test database only. | Backend typecheck/build; dry-run and refusal-on-unsafe-target checks. | BLOCKED |
| T023 | Implement the documented park read repository operation. | `backend/src/modules/Parks/`, `backend/src/config/db.ts` | T021–T022 | Repository returns only fields in the approved park contract. | Backend typecheck/build; repository test against isolated DB. | BLOCKED |
| T024 | Implement the documented park update repository operation with server-side validation. | `backend/src/modules/Parks/`, `backend/src/modules/Parks/park.validation.ts` | T023 | Invalid fields are rejected and only approved park fields can change. | Backend typecheck/build; validation and persistence tests. | BLOCKED |
| T025 | Add required indexes and integrity checks for the first approved persisted feature. | `backend/src/`, `docs/backend/DATABASE_DESIGN.md` | T021–T024 | Indexes match approved data design and are safe to rerun. | Backend typecheck/build; index bootstrap test in isolated DB. | BLOCKED |

## 6. Authentication and authorization

| ID | Task / objective | Likely files | Dependencies | Completion criteria | Testing requirements | Status |
|---|---|---|---|---|---|---|
| T026 | Mount Better Auth at the documented Express path and keep it separate from `/api/v1`. | `backend/src/app.ts`, `backend/src/lib/auth.ts` | T016, T019 | Auth and custom API paths are distinct and proxy-compatible. | Backend typecheck/build; route smoke checks. | COMPLETED |
| T027 | Verify the frontend proxy forwards auth requests and `Set-Cookie` safely. | `frontend/src/app/api/backend/[...path]/route.ts`, `frontend/src/lib/auth-client.ts` | T026 | Request origin/cookie and response cookies are forwarded without exposing secrets. | Frontend lint/typecheck/build; proxied auth/API smoke checks; origin/CSRF validation and duplicate-signup checks. | COMPLETED |
| T028 | Implement and verify email/password registration and sign-in using the approved auth client. | `frontend/src/lib/auth-client.ts`, `frontend/src/app/(auth)/login/`, `frontend/src/app/(auth)/register/`, `frontend/src/components/auth/` | T026–T027; canonical auth docs | User can complete documented account flow; no public privilege assignment. | Lint/typecheck/build; desktop/mobile browser checks; successful and duplicate synthetic auth checks. | COMPLETED |
| T029 | Add Google sign-in behavior only when approved credentials are configured. | Auth client and login UI, backend auth config | T028 | Missing OAuth settings do not break email/password. | Lint/typecheck/build; configured/unconfigured provider checks. | PENDING |
| T030 | Add server-side session, active-user, role, and ownership guards for one approved protected route. | `backend/src/middleware/`, route module | T026–T029; approved permission matrix | Guard denies missing, inactive, wrong-role, and non-owner callers. | Backend typecheck/build; authorization matrix tests. | PENDING |

## 7. Ticket booking

| ID | Task / objective | Likely files | Dependencies | Completion criteria | Testing requirements | Status |
|---|---|---|---|---|---|---|
| T031 | Implement availability read for one operating date from the approved daily-capacity contract. | `backend/src/modules/Availability/`, API contract | T023, T030 | Response is single-park, date-scoped, and contains no invented availability. | Backend typecheck/build; date and empty-state tests. | PENDING |
| T032 | Build the booking date and individual/group selection UI without payment assumptions. | `frontend/src/app/`, shared schemas | T015, T031; group rules in UD-003 | UI captures only approved booking inputs and explains unavailable dates. | Frontend lint/typecheck/build; form validation tests. | BLOCKED |
| T033 | Implement booking input validation against approved booking rules. | `backend/src/modules/Booking/booking.validation.ts` | UD-003 resolved; T031 | Invalid counts/types are rejected with standard errors. | Backend typecheck/build; boundary validation tests. | BLOCKED |
| T034 | Implement atomic daily capacity reservation with documented transaction assumptions. | Booking and Availability services/repositories | T025, T033; UD-001 and capacity policy resolved | Concurrent reservations cannot exceed configured capacity under documented DB assumptions. | Backend typecheck/build; concurrent reservation integration test. | BLOCKED |
| T035 | Implement customer booking list/detail reads scoped to the authenticated owner. | `backend/src/modules/Booking/`, frontend booking pages | T030, T034 | Customers can read only their own bookings; staff/manager access follows approved rules. | Backend typecheck/build; owner/denial tests and frontend checks. | PENDING |

## 8. Payment integration

| ID | Task / objective | Likely files | Dependencies | Completion criteria | Testing requirements | Status |
|---|---|---|---|---|---|---|
| T036 | Define provider-neutral payment interfaces without enabling a payment method. | `backend/src/modules/payment/`, canonical payment docs | T021; owner decision on payment direction | Interfaces preserve open payment choices and contain no provider commitment. | Backend typecheck/build; interface contract tests. | BLOCKED |
| T037 | Implement payment initiation only for an owner-approved provider and flow. | Payment module, payment API | T036; UD-001 resolved | Initiation follows approved method, amount, and booking transition. | Backend typecheck/build; provider sandbox tests. | BLOCKED |
| T038 | Verify webhook signatures and parse provider events safely. | Payment module, environment validation | T037 | Invalid or malformed webhook events are rejected and secrets stay server-side. | Backend typecheck/build; signature and malformed payload tests. | BLOCKED |
| T039 | Add webhook idempotency and durable payment-event reconciliation. | Payment repositories and event handler | T038 | Replays do not duplicate financial effects; failures can be reconciled. | Backend typecheck/build; duplicate and retry tests. | BLOCKED |
| T040 | Implement the approved payment failure, late-payment, expiry, and refund transitions. | Payment and Booking modules | T039; UD-001/UD-002 resolved | Every transition matches approved policy and capacity remains consistent. | Backend typecheck/build; lifecycle and concurrency tests. | BLOCKED |

## 9. QR verification

| ID | Task / objective | Likely files | Dependencies | Completion criteria | Testing requirements | Status |
|---|---|---|---|---|---|---|
| T041 | Finalize and document credential granularity and partial-arrival rules before QR implementation. | `docs/domain/BOOKING_LIFECYCLE.md`, `docs/domain/DOMAIN_RULES.md` | UD-003 | Canonical decision is approved; no implementation inference remains. | Link and consistency review. | BLOCKED |
| T042 | Generate opaque, non-guessable credentials only after the approved booking trigger. | Ticket module and booking confirmation path | T034, T040, T041 | Credentials reveal no personal/payment data and match approved granularity. | Backend typecheck/build; secrecy and issuance tests. | BLOCKED |
| T043 | Add QR presentation to the customer booking detail page. | Frontend booking detail, ticket UI | T035, T042 | Only valid owner-visible credentials are displayed accessibly. | Frontend lint/typecheck/build; owner and visual checks. | BLOCKED |
| T044 | Implement atomic gate redemption using `scan_attempt_id` as the sole idempotency key. | `backend/src/modules/Gate/` | T042; gate policy approved | Concurrent/replayed scans produce one consistent redemption result. | Backend typecheck/build; concurrent and replay tests. | BLOCKED |
| T045 | Add mobile gate scanner/manual fallback and outcome states for approved staff. | Gate frontend, `backend/src/modules/Gate/` | T030, T044 | Active authorized staff can scan and receive clear valid/invalid/already-used results. | Lint/typecheck/build; device and authorization checks. | BLOCKED |

## 10. Admin and business management

| ID | Task / objective | Likely files | Dependencies | Completion criteria | Testing requirements | Status |
|---|---|---|---|---|---|---|
| T046 | Implement primary manager park capacity and regular-ticket configuration from approved contracts. | Manager frontend, `backend/src/modules/Manager/`, Availability | T030, T034; approved price/capacity rules | Changes are permission-checked and cannot undercut reserved attendance. | Full checks; authorization and capacity tests. | PENDING |
| T047 | Implement Park Staff account administration from the approved role matrix. | Manager module, user API, manager UI | T030 | Manager can perform only explicitly approved staff actions. | Backend typecheck/build; role and active-state tests. | PENDING |
| T048 | Reconcile Additional Manager permission-request lifecycle into canonical docs before implementation. | `docs/domain/ROLE_PERMISSIONS.md`, `REQUIREMENTS.md`, backend/API docs | Existing owner-confirmed workflow | Request/item/final-confirm/revocation states and notifications agree across canonical docs. | Cross-doc consistency and link checks. | PENDING |
| T049 | Implement the approved Additional Manager permission request lifecycle and notifications. | Manager module, permission UI, notification module | T048; permission decisions documented | All confirmed request/review/finalization/cancel/revoke rules are enforced. | Full checks; transition, authorization, notification tests. | PENDING |
| T050 | Reconcile independent Shop and Entertainment Center ownership and fee scopes before their workspaces. | `docs/product/`, `docs/domain/`, `docs/api/`, `docs/backend/` | Latest owner-confirmed business rules | Business scopes, data ownership, and manager fee-only access are unambiguous. | Cross-doc consistency and link checks. | PENDING |

## 11. Notifications

| ID | Task / objective | Likely files | Dependencies | Completion criteria | Testing requirements | Status |
|---|---|---|---|---|---|---|
| T051 | Reconcile confirmed in-app notification lifecycle and retention into canonical docs. | `docs/domain/`, `docs/api/`, `docs/backend/` | T048 | Event recipients, deletion, expiry, read state, and filters are consistent. | Link and cross-doc checks. | PENDING |
| T052 | Implement notification creation for approved workflow events with recipient scoping. | Notification module and triggering services | T051, T049 | Only documented in-app events go to documented recipients. | Backend typecheck/build; recipient/event tests. | PENDING |
| T053 | Implement notification list, All/Read/Unread filtering, and unread count. | Notification API and frontend UI | T052 | Results are user-scoped and counts match unread records. | Backend/frontend checks; filter and isolation tests. | PENDING |
| T054 | Implement mark-all-read and per-user history deletion semantics. | Notification API, repository, UI | T053 | User action affects only that user's history/read state. | Full checks; ownership and state tests. | PENDING |
| T055 | Implement seven-day system expiry without deleting unrelated business records. | Notification job/worker and backend docs | T052; durable job strategy approved | Expired notification records are removed on the approved schedule; retention semantics hold. | Backend checks; clock/expiry and retry tests. | PENDING |

## 12. Testing and deployment

| ID | Task / objective | Likely files | Dependencies | Completion criteria | Testing requirements | Status |
|---|---|---|---|---|---|---|
| T056 | Configure the smallest approved frontend and backend automated test foundation. | Root/frontend/backend package files, test config | T016; dependency approval per `AGENTS.md` | Test commands are documented, deterministic, and isolated from production. | Run sample unit and integration checks. | PENDING |
| T057 | Add end-to-end coverage for the approved customer booking and gate journey. | Test suites, frontend and backend | T028, T035, T045; booking/payment/QR decisions | Critical journey checks cover success, denial, capacity and failure states. | Run end-to-end suite against isolated test services. | BLOCKED |
| T058 | Add security regression coverage for auth, RBAC, ownership, webhook, and data redaction. | Backend/frontend tests | T030, T039, T049, T052 | Tests prevent privilege/ownership bypass and secret leakage. | Run focused security regression suite. | PENDING |
| T059 | Verify production builds, deployment configuration, health checks, and environment boundaries. | `frontend/vercel.json`, `backend/vercel.json`, deployment docs | T016–T020, T056 | Independent deployments build and use correct backend-only secrets/config. | Frontend lint/typecheck/build; backend typecheck/build; deployment dry-run. | PENDING |
| T060 | Complete final integration, operational, and security review and prepare a release checklist. | Relevant tests and `docs/backend/DEPLOYMENT.md` | T057–T059 and all approved feature tasks | All approved MVP criteria pass; open decisions and residual risks are explicit. | Run all required project checks and integration/security suites. | PENDING |

## Current execution note

Tasks T001–T005, T006–T013, T016–T020, and T026–T028 are complete. Frontend lint, typecheck, and production build passed for source changes. T002 confirmed the palette; T003 replaced repeated colors with semantic tokens and corrected booking CTA contrast to 5.60:1 at rest and 5.02:1 on hover. T004 applied the owner-confirmed Barlow primary font and Noto Sans Bengali fallback through Next.js self-hosted font support, and aligned responsive homepage heading/body sizes with the documented type scale; browser verification confirmed Barlow rendered at mobile size. T005 added a contrasting focus treatment for the amber CTA. T006 checks at 701px, 700px, and 390px found no header overflow; T007 checks at 320px, 390px, and 1280px found no hero or page overflow. T008 confirmed responsive image cropping and visible photo-credit placement. T009 confirmed named skip link, main landmark, labelled hero image, and one primary heading. T010 confirmed reduced-motion overrides all CSS animations and transitions. T011 found `/book`, `/login`, and `/register` routes missing; `#home`, `#about`, `#attractions`, and `#contact` targets missing. T028 added `/login` and `/register` with the Better Auth email/password client, accessible form feedback, and responsive layouts. T027 diagnosis found the Next proxy omitted the `Origin` request header, causing Better Auth signup CSRF checks to return `403 MISSING_OR_NULL_ORIGIN`; forwarding `origin` resolved it. A synthetic signup through the proxy returned 200 with a user and session cookie, and a duplicate returned 422 `USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL`; a short password with a valid origin returned the expected 400 `PASSWORD_TOO_SHORT`. One synthetic diagnostic user remains in the configured MongoDB database; no deletion was performed. The browser automation service was unavailable for a post-fix desktop/mobile browser run, and the user's populated form was left untouched. T012 confirmed native summary toggles with Enter/Space and exposes the `Open navigation menu` name. T013 added reusable loading, empty, and error primitives using existing dependencies; lint, typecheck, and build passed. T016 now uses the validated 4000 default port, includes the Vercel Express entrypoint, and documents the actual `frontend/` project root; backend typecheck/build passed. T017 confirmed invalid required settings and port values are rejected without leaking a sentinel secret; backend typecheck/build passed. T018 now reuses a Mongo connection promise, sanitizes connection failures, initializes before local/serverless request handling, and closes the local pool on shutdown. A mocked lifecycle check verified failed-connect retry, concurrent connection reuse, and cleanup; backend typecheck/build passed without contacting MongoDB. T019 wires the documented `NOT_FOUND` envelope and global error middleware, and no longer logs raw exception objects. The 404 HTTP smoke check and backend typecheck/build passed. T020 added the documented `/api/v1/health` endpoint; its HTTP smoke check returned only `{ status: "ok" }`, and backend typecheck/build passed. T026 mounts Better Auth on `/api/auth` separately from `/api/v1`; `/api/auth/ok` returned `{ ok: true }` while `/api/v1/health` stayed independent, and backend typecheck/build passed. T021–T025 are blocked because the documented API uses UUID identifiers and string operating hours while the current Mongo model uses ObjectId and structured operating hours; the database docs permit multiple ID choices without specifying the serialization mapping. Do not choose a mapping before the canonical data/API documents are reconciled. T014 is blocked because backend has `/api/v1/parks` while the documented public contract is `/api/v1/park`, and the page data operation is not wired to the approved contract. T015 is blocked because no `/book` page exists and UD-001 leaves the payment/booking confirmation path unresolved. Existing uncommitted changes were present at task start; task commits must stage only the files belonging to that task. Push is authorized by the project owner, but must stop if Git credentials, remote access, or review protection blocks it.
