import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
});

const proxyEnvSchema = z.object({
  BACKEND_API_URL: z.string().url().default("http://localhost:4000"),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ProxyEnv = z.infer<typeof proxyEnvSchema>;

/**
 * Validates public frontend environment variables using Zod.
 */
export function getPublicEnv(): PublicEnv {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  });

  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid frontend environment configuration: ${formatted}`);
  }

  return parsed.data;
}

/**
 * Validates server-only proxy environment variables using Zod.
 */
export function getProxyEnv(): ProxyEnv {
  const parsed = proxyEnvSchema.safeParse({
    BACKEND_API_URL: process.env.BACKEND_API_URL,
  });

  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid proxy environment configuration: ${formatted}`);
  }

  return parsed.data;
}
