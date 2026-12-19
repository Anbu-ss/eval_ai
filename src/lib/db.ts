import mysql, {
  type ExecuteValues,
  type Pool,
  type PoolConnection,
  type PoolOptions,
  type ResultSetHeader,
  type RowDataPacket,
} from "mysql2/promise";
import { getServerEnv, isDatabaseConfigured } from "@/config/env";

declare global {
  var __evalaiMysqlPool: Pool | undefined;
}

function buildPoolOptions(): PoolOptions {
  const env = getServerEnv();

  if (env.DATABASE_URL) {
    return {
      uri: env.DATABASE_URL,
      connectionLimit: env.DB_CONNECTION_LIMIT,
      waitForConnections: true,
      queueLimit: 0,
      enableKeepAlive: true,
    };
  }

  return {
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    connectionLimit: env.DB_CONNECTION_LIMIT,
    waitForConnections: true,
    queueLimit: 0,
    enableKeepAlive: true,
    ssl: env.DB_SSL ? { rejectUnauthorized: true } : undefined,
  };
}

/**
 * Lazily returns a singleton MySQL connection pool.
 * Never opens a socket during build or until a query executes.
 */
export function getDbPool(): Pool {
  if (!isDatabaseConfigured()) {
    throw new Error(
      "MySQL is not configured. Copy .env.example to .env.local and set your DB_* variables."
    );
  }

  if (!globalThis.__evalaiMysqlPool) {
    globalThis.__evalaiMysqlPool = mysql.createPool(buildPoolOptions());
  }

  return globalThis.__evalaiMysqlPool;
}

/**
 * Runs a parameterized SELECT query and returns typed rows.
 */
export async function queryRows<T extends RowDataPacket = RowDataPacket>(
  sql: string,
  params: ExecuteValues = []
): Promise<T[]> {
  const pool = getDbPool();
  const [rows] = await pool.execute<T[]>(sql, params);
  return rows;
}

/**
 * Runs a parameterized INSERT/UPDATE/DELETE statement.
 */
export async function executeStatement(
  sql: string,
  params: ExecuteValues = []
): Promise<ResultSetHeader> {
  const pool = getDbPool();
  const [result] = await pool.execute<ResultSetHeader>(sql, params);
  return result;
}

/**
 * Executes multiple queries atomically inside a MySQL transaction.
 */
export async function withTransaction<T>(
  callback: (connection: PoolConnection) => Promise<T>
): Promise<T> {
  const connection = await getDbPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Lightweight connectivity check for health diagnostics.
 */
export async function pingDatabase(): Promise<boolean> {
  if (!isDatabaseConfigured()) {
    return false;
  }

  try {
    const [rows] = await getDbPool().query("SELECT 1 AS ok");
    return Array.isArray(rows) && rows.length > 0;
  } catch {
    return false;
  }
}
