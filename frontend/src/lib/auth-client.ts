"use client";

import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/** Keep browser auth on the same-origin Next.js proxy; Express owns Better Auth. */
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

export const { signIn, signUp, useSession } = authClient;
