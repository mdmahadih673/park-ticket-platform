# Authentication Architecture

> **Canonical implementation:** [BACKEND_ARCHITECTURE.md](./BACKEND_ARCHITECTURE.md) and the
> [Better Auth configuration](../../backend/src/lib/auth.ts). Business requirements remain canonical
> in [REQUIREMENTS.md](../domain/REQUIREMENTS.md); API wire contracts remain in
> [API_SPECIFICATION.md](../api/API_SPECIFICATION.md).

## Better Auth configuration

The backend uses Better Auth `1.7.29` with its MongoDB adapter and MongoDB Driver 7.
`backend/src/lib/auth.ts` currently configures `mongodbAdapter(db, { client })`, `secret`,
`baseURL`, the frontend as a trusted origin, Email/Password, and Google only when both Google
credentials are present. Express mounts `toNodeHandler(auth)` at `/api/auth/*` before
`express.json()` in [backend/src/app.ts](../../backend/src/app.ts).

### User domain fields

The `user` collection must carry the domain fields described in
[DATABASE_DESIGN.md](./DATABASE_DESIGN.md):

| Better Auth `user.additionalFields` | Type           | Policy                                                                                                                                                        |
| ----------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `role`                              | string         | Server-owned (`input: false`); self-serve account creation defaults to `CUSTOMER`. Privileged roles are assigned only by authorized server-side provisioning. |
| `is_active`                         | boolean        | Server-owned (`input: false`); defaults to `true`.                                                                                                            |
| `created_by_user_id`                | string or null | Server-owned (`input: false`); null for self-registration and set by the authorized creator for provisioned accounts.                                         |

Set each field `required: false` if existing Better Auth or domain documents may predate the field.
Do not accept these values from public registration input. `input: false` is important because
Better Auth additional fields are otherwise writable by default.
[Better Auth additional fields](https://better-auth.com/docs/concepts/typescript)

`backend/src/lib/auth.ts` declares these fields as server-owned Better Auth additional fields. Public
registration therefore receives the `CUSTOMER` default and cannot submit a privileged role. The
frontend client mirrors these field types with `inferAdditionalFields`; this is for client typing,
not a security boundary.

Keep server authorization authoritative; client type inference is not a security control.
[Better Auth additional fields and client inference](https://better-auth.com/docs/concepts/typescript)

## Sign-in methods

- **Email/Password:** Enabled by `emailAndPassword: { enabled: true }`. Better Auth owns credential
  hashing and account/session persistence. Do not add a second password storage path.
- **Google OAuth:** The Google provider is conditionally configured with `GOOGLE_CLIENT_ID` and
  `GOOGLE_CLIENT_SECRET`. Both must be set in the backend deployment for the provider to be
  available. Keep them out of frontend environment variables.

The Better Auth handler currently serves `/api/auth/*`. Its built-in sign-up/sign-in paths are
distinct from any `/api/v1` API contract; keep the contract and implementation aligned in the
relevant API implementation work rather than claiming undocumented endpoints here.

## Proxy, callback URL, and cookies

The path mapping is:

| Layer                                | Path                    |
| ------------------------------------ | ----------------------- |
| Browser Better Auth client base path | `/api/backend/api/auth` |
| Next.js catch-all proxy route        | `/api/backend/*`        |
| Internal Express Better Auth mount   | `/api/auth/*`           |
| Google callback proxy route          | `/api/auth/*` on Next.js |

For example, browser `/api/backend/api/auth/<auth-endpoint>` is forwarded to Express
`/api/auth/<auth-endpoint>`. The frontend client is
[frontend/src/lib/auth-client.ts](../../frontend/src/lib/auth-client.ts); the catch-all handler is
[frontend/src/app/api/backend/[...path]/route.ts](../../frontend/src/app/api/backend/%5B...path%5D/route.ts).
It forwards the request `cookie` and relevant headers, then relays every `Set-Cookie` header and the
upstream status and `Location` response header. Keep sign-in initiation and callback traffic on this
proxy path so browser cookies remain first-party on the frontend origin. Better Auth endpoints are
separate from the custom `/api/v1/*` REST API and are not defined in the `/api/v1` OpenAPI paths.

For Google OAuth, Better Auth uses the frontend origin as `BETTER_AUTH_URL` and the `/api/auth`
base path. The Next.js `/api/auth/[...all]` route forwards callback requests to the existing Express
Better Auth instance at `/api/auth/*`; sign-in initiation continues through the existing
`/api/backend/*` proxy. The frontend does not create a second Better Auth or MongoDB connection. This keeps
Better Auth's server route base aligned with Express while the browser receives its session cookie
on the frontend origin. Configure `BETTER_AUTH_URL` as the frontend origin only (for example,
`https://<frontend-domain>`). The resulting Google Authorized redirect URI is:

```text
https://<frontend-domain>/api/auth/callback/google
```

Register that exact deployment URI in Google OAuth configuration. For a non-production frontend or
preview deployment, register its exact callback URI only if Google OAuth is intended to work there.
Do not place a real domain or credential in source control. Better Auth constructs the callback from
its configured base URL; see
[Google provider configuration](https://better-auth.com/docs/authentication/google).

`BETTER_AUTH_URL` and `FRONTEND_URL` are both frontend origins, with different purposes: Better Auth
uses the former to build its public callback URL, while the latter remains the trusted frontend
origin for Better Auth and Express CORS. Do not append `/api/backend` to either origin.

## Separate Vercel deployments and secret ownership

- **Frontend Vercel project:** owns `BACKEND_API_URL` (server-only, backend origin) and optionally
  `NEXT_PUBLIC_APP_URL` (public frontend origin). The proxy target must be the backend deployment,
  without `/api/backend` appended.
- **Backend Vercel project:** owns `FRONTEND_URL`, `BETTER_AUTH_URL`, `MONGODB_URI`,
  `MONGODB_DB_NAME`, `BETTER_AUTH_SECRET`, and optional `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.
- `BETTER_AUTH_URL` is the externally reachable auth base through the frontend proxy;
  `BACKEND_API_URL` is the private server-to-server destination. They have different owners and
  purposes.
- Use distinct environment values for development, preview, and production. Never expose
  `MONGODB_URI`, `BETTER_AUTH_SECRET`, or Google credentials through `NEXT_PUBLIC_*` variables or
  the browser bundle.

## Session and authorization rules

Better Auth persists sessions in MongoDB. The Express backend remains the authority for active-user
checks, role checks, ownership, and operator approval. The role and other domain attributes must be
obtained from trusted stored/session data and must never be trusted from request bodies. Exact
permissions and unresolved permissions are defined in [AUTHORIZATION.md](./AUTHORIZATION.md) and
[ROLE_PERMISSIONS.md](../domain/ROLE_PERMISSIONS.md). Keep `UD-001`–`UD-006` unresolved.

The frontend `src/proxy.ts` validates the Better Auth session against Express before serving profile
and role dashboard routes. It redirects unauthenticated or inactive users to sign-in and redirects
users without the route's role to their own role home. Client-side session checks remain for UI
state; they do not replace this server-side route check or backend authorization for API resources.
