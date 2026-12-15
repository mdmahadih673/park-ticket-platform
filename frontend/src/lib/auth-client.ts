"use client";

import { createAuthClient } from "better-auth/react";

/**
 * Better Auth client routed through the Next.js /api/backend/* proxy
 * so session cookies remain first-party on the frontend origin.
 */
export const authClient = createAuthClient({
  basePath: "/api/backend/api/auth",
});
