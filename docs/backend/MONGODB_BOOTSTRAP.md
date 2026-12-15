# MongoDB Collection Bootstrap

> **Canonical data model:** [DATABASE_DESIGN.md](./DATABASE_DESIGN.md). This guide describes a safe procedure for applying that design; it does not create or alter the approved schema.

## Collections

Initialize every domain collection defined in [DATABASE_DESIGN.md, Section 3](./DATABASE_DESIGN.md#3-mongodb-collections--document-schemas); apply its note about the recommended audit log as written. User and auth collections are managed according to the Better Auth `1.7.29` MongoDB adapter configuration; do not create competing user/session/account collections under guessed names. Confirm the adapter's configured collection mapping before provisioning those collections explicitly.

MongoDB can create a collection implicitly on first write. Prefer explicit initialization for collections where validators are required, and initialize required collections before serving traffic. Do not insert fabricated park, manager, or other business records as part of schema bootstrap.

## Indexes

Create all **unique constraints** and **query performance indexes** declared in [DATABASE_DESIGN.md, Section 4](./DATABASE_DESIGN.md#4-mongodb-indexes--validation-rules). That section is the sole authority for the collection names, key fields, key order, and uniqueness options; this guide only defines how to apply them safely.

Use stable, explicit index names in a bootstrap implementation, and make index creation repeatable with `createIndex` using the same key and options. Verify existing indexes before changing names or uniqueness. A unique index cannot be safely applied while duplicate values exist; preflight, report, and remediate according to an approved data migration plan rather than deleting records automatically.

## `$jsonSchema` validation

Apply `$jsonSchema` validators from the collection schemas and constraints listed in [DATABASE_DESIGN.md, Sections 3–4](./DATABASE_DESIGN.md#3-mongodb-collections--document-schemas), alongside Express Zod validation. That design is authoritative for required fields, BSON types, enum values, and numeric bounds; do not restate or expand those rules in bootstrap code. For an existing collection, use `collMod` to apply or update its validator; for a new collection, create it with the validator. A repeatable bootstrap should inspect collection/index state and converge to the declared schema without dropping data.

## Safe, repeatable procedure

1. Select the intended environment explicitly and confirm the MongoDB database name and cluster before any write. Refuse to run against production from local development tooling.
2. Confirm the target database is empty for first provisioning or take a verified backup and inspect existing collection/index state before an upgrade.
3. Create missing collections with their approved validators. For existing collections, audit documents for violations before tightening validation; report invalid records and resolve them through a reviewed migration.
4. Create declared indexes idempotently. Resolve duplicate data before adding unique constraints; never silently drop documents or indexes to make bootstrap pass.
5. Read back collection validators and index definitions, compare them to the database design, and record the bootstrap version/result in deployment records.
6. Run application integration and transaction checks against the isolated target before promoting the same reviewed bootstrap to production.

Bootstrap tooling should use MongoDB Driver 7 and the existing validated backend environment configuration. Credentials must come from the relevant environment secret store, never from source-controlled scripts or documentation.

## Development and production

- **Development/CI:** Use a disposable database with the same required replica-set capability as the target when exercising transactions. Bootstrap may be repeated from scratch. Test cleanup must only remove uniquely named test data.
- **Production:** Use a dedicated MongoDB Atlas database and least-privilege deployment identity. Back up before validator or index changes; apply changes through an explicit reviewed release step, monitor index builds and validation failures, then verify indexes and health before routing traffic.
- MongoDB Atlas transactions require replica set support. Capacity and gate-redemption correctness depend on atomic conditional updates/transactions specified in the database design.
- **Current implementation status:** No MongoDB collection/index/validator bootstrap utility exists in the backend yet. This document records the required procedure; implementing it is separate backend work.
