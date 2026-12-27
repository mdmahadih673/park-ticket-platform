import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import type { Db, MongoClient } from "mongodb";
import { getBackendEnv } from "../config/env.js";

/**
 * Creates a Better Auth 1.7.29 instance backed by MongoDB Atlas (Driver 7).
 * Supports Email/Password and Google OAuth (when configured).
 */
export function createAuth(db: Db, client: MongoClient) {
  const env = getBackendEnv();

  const socialProviders =
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
          },
        }
      : undefined;

  return betterAuth({
    database: mongodbAdapter(db, { client }),
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    basePath: "/api/auth",
    trustedOrigins: [env.FRONTEND_URL],
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          input: false,
          defaultValue: "CUSTOMER",
        },
        is_active: {
          type: "boolean",
          required: false,
          input: false,
          defaultValue: true,
        },
        created_by_user_id: {
          type: "string",
          required: false,
          input: false,
          defaultValue: null,
        },
      },
    },
    emailAndPassword: {
      enabled: true,
    },
    ...(socialProviders ? { socialProviders } : {}),
  });
}
