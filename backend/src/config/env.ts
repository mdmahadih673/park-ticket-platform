import "dotenv/config";
import { z } from "zod";

type BackendEnv = z.infer<typeof backendEnvSchema>;

const backendEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  FRONTEND_URL: z.string().url().default("http://localhost:3000"),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  MONGODB_DB_NAME: z.string().min(1).default("park_ticket_platform"),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters long"),
  BETTER_AUTH_URL: z.string().url().default("http://localhost:4000"),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  DEFAULT_TIMEZONE: z.literal("Asia/Dhaka").default("Asia/Dhaka"),
  DEFAULT_CURRENCY: z.literal("BDT").default("BDT"),
});

let cachedEnv: BackendEnv | null = null;

export function getBackendPort() {
  return backendEnvSchema.shape.PORT.parse(process.env.PORT);
}

/**
 * Validates and returns backend environment variables using Zod.
 * Fails fast when required MongoDB or Better Auth settings are missing.
 */
export function getBackendEnv() {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = backendEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid backend environment configuration: ${formatted}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}
