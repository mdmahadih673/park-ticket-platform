"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

/**
 * Better Auth client routed through the Next.js /api/backend/* proxy
 * so session cookies remain first-party on the frontend origin.
 */
export const authClient = createAuthClient({
  basePath: "/api/backend/api/auth",
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string", required: false },
        is_active: { type: "boolean", required: false },
        created_by_user_id: { type: "string", required: false },
      },
    }),
  ],
});
