# Error Handling Standard

> **Source of Truth:** [API_SPECIFICATION.md](../api/API_SPECIFICATION.md)

## 1. Uniform JSON Error Envelope
All `/api/v1/*` error responses use:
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
Implemented via `sendApiError(res, status, code, message, details)` and global `errorHandler` middleware in [backend/src/middleware/errorHandler.ts](../../backend/src/middleware/errorHandler.ts), mounted by [backend/src/app.ts](../../backend/src/app.ts).

## 2. Standard HTTP Status & Code Mapping
| HTTP Status | Error Codes | Usage |
| :--- | :--- | :--- |
| `400` | `VALIDATION_ERROR` | Zod request/param validation failure |
| `401` | `UNAUTHENTICATED`, `INVALID_CREDENTIALS` | Missing/expired session or wrong credentials |
| `403` | `FORBIDDEN`, `OPERATOR_NOT_APPROVED`, `ACCOUNT_DEACTIVATED` | RBAC, ownership, approval, or active-status failure |
| `404` | `NOT_FOUND`, `INVALID_TOKEN` | Missing resource or unknown QR token |
| `409` | `DATE_NOT_AVAILABLE`, `CAPACITY_EXCEEDED`, `CAPACITY_BELOW_RESERVED`, `UNCONFIRMED_BOOKING`, `WRONG_DATE`, `ALREADY_REDEEMED`, `PARK_ALREADY_PROVISIONED`, `EMAIL_ALREADY_EXISTS` | Business state or concurrency conflict |
| `500` | `INTERNAL_ERROR` | Unhandled server error (never leaks stack traces to clients) |
| `502` | `INTERNAL_ERROR` | Next.js `/api/backend/*` proxy unable to reach Express |
