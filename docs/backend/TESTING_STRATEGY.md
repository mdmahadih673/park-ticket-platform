# Testing Strategy

> **Authority:** Business expectations come from [REQUIREMENTS.md](../domain/REQUIREMENTS.md); endpoint behavior from [API_SPECIFICATION.md](../api/API_SPECIFICATION.md); MongoDB invariants from [DATABASE_DESIGN.md](./DATABASE_DESIGN.md). This strategy does not resolve `UD-001`–`UD-006`.

## Recommended tools

Use Vitest for TypeScript unit/integration test orchestration, Supertest for Express requests, and Playwright for browser-level frontend flows. Use the MongoDB Node.js Driver against an isolated MongoDB replica set for transaction and concurrency tests. `mongodb-memory-server` configured as a replica set is a local CI option; a dedicated disposable MongoDB test deployment is an alternative. These are recommendations only; no test dependencies are currently installed or prescribed by this document.

## Test layers

### Unit tests

- Test Zod validation, environment parsing, API error envelope mapping, pure date/currency helpers, authorization policy predicates, and state transition helpers independently.
- Stub external boundaries such as provider calls. Do not mock the conditional MongoDB update predicate when testing database concurrency behavior.
- Cover valid and invalid inputs, authorization denials, missing records, and boundary values from the canonical requirements and database design.

### API integration tests

- Start the Express application with a test database and issue requests through Supertest.
- Verify route mounting, Better Auth handler placement before JSON parsing, request validation, response status and error envelope, cookie behavior, and persistence of representative documents.
- Cover public versus authenticated routes, invalid sessions, pagination/filters where specified, and not-found behavior against the API contract.
- Keep tests within implemented routes. Do not create feature expectations for endpoints or policies that remain unresolved.

### Authentication and RBAC tests

- Cover email/password sign-up/sign-in, sign-out, session lookup, invalid credentials, and deactivated accounts where implemented.
- Cover Google OAuth configuration and callback behavior with provider interaction mocked or isolated; tests must not require real credentials or contact Google.
- Verify that public input cannot set `role`, `is_active`, or `created_by_user_id`; verify allowed server-side provisioning paths assign them correctly once `user.additionalFields` is implemented.
- For every protected action, test unauthenticated, wrong-role, inactive staff, unapproved operator, non-owner, and permitted owner/role cases from the canonical permission matrix.
- Test that requests through `/api/backend/*` forward request cookies and preserve all upstream `Set-Cookie` headers and redirects.

### Daily capacity concurrency tests

- Run against a transaction-capable replica set and a fresh ledger with a known capacity.
- Launch concurrent booking requests whose combined visitor count exceeds the capacity. Assert the successful reservation total never exceeds `capacity_limit`, every successful booking corresponds to one reservation, and failed attempts leave no partial booking/payment writes.
- Cover closed/missing dates and exact-capacity boundary cases. Use separate ledger dates in tests to avoid cross-test contention.

### Duplicate QR redemption prevention tests

- Use confirmed bookings and tickets in the isolated database. Submit concurrent scans for one ticket with distinct `scan_attempt_id` values and verify that no more than the entitled count is admitted.
- Repeat the same `scan_attempt_id` concurrently and after a simulated lost response; verify the stored result is replayed and the ticket is not incremented twice.
- Assert rejection attempts are recorded consistently and do not mutate ticket redemption state. Group redemption step behavior follows `UD-003` and must not be hard-coded before it is resolved.

## Test data and environment isolation

- Use a dedicated test database name or dedicated disposable cluster, separate from development, preview, and production credentials and data. Fail fast if a test process is configured with a non-test database identifier.
- Never point automated cleanup at a shared or production database. Drop only the uniquely named test database/collections created by that test run; use unique test identifiers and deterministic fixtures.
- Provide test-only Better Auth secrets and fake OAuth settings. Tests must not log secrets, send real email, invoke real OAuth, or call a live payment provider.
- Integration tests that require multi-document transactions need a replica set. A standalone MongoDB process cannot validate those behaviors.
- Run tests with fixed clocks/time zones where date boundaries matter; operating dates are evaluated in `Asia/Dhaka` and persisted timestamps remain UTC.
- Ensure parallel test workers use separate databases or isolated fixture namespaces when mutating shared collections.

## Execution and coverage expectations

When a test suite is added, expose stable root and backend scripts and run unit, API integration, auth/RBAC, concurrency, and frontend browser suites as applicable. Use coverage reports to find untested branches, with explicit focus on deny paths and race conditions. Coverage percentages should be chosen by the project team; this document does not invent a numeric quality gate.

Current status: the repository has a backend syntax check but no configured application test runner or test dependencies. Test implementation is a later engineering task; this document only defines the strategy.
