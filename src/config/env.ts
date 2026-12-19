import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  AUTH_SECRET: z.string().optional(),
  ALLOW_DEV_AUTH: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === "true")),
  DEV_AUTH_PASSWORD: z.string().optional(),
  SESSION_COOKIE_SECURE: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === "true")),
  DB_HOST: z.string().min(1).default("127.0.0.1"),
  DB_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
  DB_USER: z.string().min(1).default("evalai_user"),
  DB_PASSWORD: z.string().default(""),
  DB_NAME: z.string().min(1).default("evalai_db"),
  DB_CONNECTION_LIMIT: z.coerce.number().int().min(1).max(100).default(10),
  DB_SSL: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  DATABASE_URL: z.string().optional(),
});

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("EvalAI"),
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;
export type PublicEnv = z.infer<typeof publicEnvSchema>;

/**
 * Validated public environment variables (safe for client and server).
 */
export function getPublicEnv(): PublicEnv {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  });
}

/**
 * Validated server-only environment variables for MySQL and authentication.
 * Must only be called on the server.
 */
export function getServerEnv(): ServerEnv {
  return serverEnvSchema.parse({
    NODE_ENV: process.env.NODE_ENV,
    AUTH_SECRET: process.env.AUTH_SECRET || undefined,
    ALLOW_DEV_AUTH: process.env.ALLOW_DEV_AUTH || undefined,
    DEV_AUTH_PASSWORD: process.env.DEV_AUTH_PASSWORD || undefined,
    SESSION_COOKIE_SECURE: process.env.SESSION_COOKIE_SECURE || undefined,
    DB_HOST: process.env.DB_HOST,
    DB_PORT: process.env.DB_PORT,
    DB_USER: process.env.DB_USER,
    DB_PASSWORD: process.env.DB_PASSWORD,
    DB_NAME: process.env.DB_NAME,
    DB_CONNECTION_LIMIT: process.env.DB_CONNECTION_LIMIT,
    DB_SSL: process.env.DB_SSL,
    DATABASE_URL: process.env.DATABASE_URL || undefined,
  });
}

/**
 * Checks whether MySQL connection variables have been explicitly provided
 * without exposing credential values or attempting a network connection.
 */
export function isDatabaseConfigured(): boolean {
  if (process.env.DATABASE_URL) {
    return true;
  }

  return Boolean(
    process.env.DB_HOST &&
      process.env.DB_USER &&
      process.env.DB_NAME &&
      process.env.DB_PASSWORD !== undefined &&
      process.env.DB_PASSWORD !== "" &&
      process.env.DB_PASSWORD !== "change_me"
  );
}

/**
 * Determines whether the clearly-labelled development auth provider is allowed.
 */
export function isDevAuthEnabled(): boolean {
  if (process.env.ALLOW_DEV_AUTH === "true") {
    return true;
  }
  if (process.env.ALLOW_DEV_AUTH === "false") {
    return false;
  }
  return process.env.NODE_ENV !== "production";
}
