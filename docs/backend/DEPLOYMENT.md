# Deployment Guide

> **Architecture authority:** [BACKEND_ARCHITECTURE.md](./BACKEND_ARCHITECTURE.md). Product and domain behavior remain governed by canonical documents in `docs/product/` and `docs/domain/`.

## Deployment shape

Deploy the repository as two independent Vercel projects:

1. **Frontend project:** project root is the repository root and uses the root `vercel.json` Next.js framework configuration.
2. **Backend project:** project root is `backend/`; its `vercel.json` rewrites requests to `api/index.ts`, the TypeScript Express serverless entry point.

Set the frontend's server-only `BACKEND_API_URL` to the backend deployment origin. Browser requests use the Next.js `/api/backend/*` proxy; the browser should not be configured to call the backend deployment directly. Keep frontend and backend environment variables scoped to their owning project and environment (development, preview, production).

## Environment ownership

| Variable | Owner | Purpose |
| --- | --- | --- |
| `BACKEND_API_URL` | Frontend | Server-only origin for the Next.js proxy target. |
| `NEXT_PUBLIC_APP_URL` | Frontend | Public frontend origin where needed by frontend configuration. |
| `FRONTEND_URL` | Backend | Frontend origin trusted by Better Auth and allowed by Express CORS. |
| `BETTER_AUTH_URL` | Backend | Public auth base used to construct auth/OAuth URLs. Configure to frontend origin plus `/api/backend` so the default `/api/auth` path resolves through the proxy. |
| `MONGODB_URI` | Backend | MongoDB Atlas connection string. Never expose to frontend. |
| `MONGODB_DB_NAME` | Backend | Database name selected for this deployment environment. |
| `BETTER_AUTH_SECRET` | Backend | Better Auth signing/encryption secret; keep stable for the environment and out of frontend variables. |
| `GOOGLE_CLIENT_ID` | Backend | Optional Google OAuth client identifier. |
| `GOOGLE_CLIENT_SECRET` | Backend | Optional Google OAuth client secret. |
| `NODE_ENV`, `PORT`, `DEFAULT_TIMEZONE`, `DEFAULT_CURRENCY` | Backend runtime | Runtime/localization settings; production platform may provide `NODE_ENV` and the function runtime controls listening behavior. |

Configure real values only in Vercel's environment settings or local ignored `.env` files. Do not put secrets in `NEXT_PUBLIC_*`, client code, docs, logs, or checked-in examples. Keep frontend `BACKEND_API_URL` and backend `FRONTEND_URL` coordinated to the corresponding deployment pair.

## Google OAuth callback

The Google provider callback path is `/api/auth/callback/google`. Because the client uses `/api/backend/api/auth`, set backend `BETTER_AUTH_URL` to the externally reachable frontend origin plus `/api/backend`; register the resulting exact redirect URI with Google:

```text
https://<frontend-domain>/api/backend/api/auth/callback/google
```

Configure a separate exact redirect URI for each preview domain where OAuth is intentionally enabled. The callback must return to the frontend proxy, which forwards the callback request and its cookies to Express. `FRONTEND_URL` is only the frontend origin (no proxy path); `BETTER_AUTH_URL` includes the `/api/backend` prefix. See [AUTHENTICATION.md](./AUTHENTICATION.md) for the implementation and cookie boundary.

## Deployment and verification sequence

1. Provision the intended MongoDB Atlas database and apply the reviewed collection/index/validator bootstrap described in [MONGODB_BOOTSTRAP.md](./MONGODB_BOOTSTRAP.md).
2. Configure backend environment values and deploy the backend project. Confirm `GET /api/v1/health` returns the expected health response from the backend deployment.
3. Configure frontend `BACKEND_API_URL` to that backend origin and deploy the frontend project.
4. Confirm the proxied health route `GET https://<frontend-domain>/api/backend/api/v1/health` responds successfully. This verifies the deployed Next.js proxy reaches Express.
5. Verify auth routes are served through `/api/backend/api/auth/*`; confirm the browser receives expected `Set-Cookie` headers from the frontend origin and requests forward the session cookie.
6. If Google OAuth is enabled, verify the provider redirect URI exactly matches the configured frontend proxy callback and perform a controlled sign-in check in that environment.
7. Verify logs contain no secret values, MongoDB connectivity succeeds, and the deployment's configured runtime is healthy before directing users to it.

Do not claim business endpoints are operational unless implemented and verified. Deployment verification does not settle `UD-001`–`UD-006` or authorize payment, refund, group booking, or operator policy choices.
