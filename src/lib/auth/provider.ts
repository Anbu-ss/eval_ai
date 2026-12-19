import { isDatabaseConfigured, isDevAuthEnabled } from "@/config/env";
import { developmentAuthProvider } from "@/lib/auth/dev-provider";
import { mysqlAuthProvider } from "@/lib/auth/mysql-provider";
import type { AuthProvider } from "@/types/auth";

/**
 * Automatically selects MySQL authentication when DB_* environment variables
 * are configured. Falls back cleanly to the clearly-labelled development
 * provider only when MySQL is not configured and dev auth is allowed.
 */
export function getAuthProvider(): AuthProvider {
  if (isDatabaseConfigured()) {
    return mysqlAuthProvider;
  }

  if (isDevAuthEnabled()) {
    return developmentAuthProvider;
  }

  return mysqlAuthProvider;
}
