import { readFile } from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";
import { getServerEnv, isDatabaseConfigured } from "../src/config/env";

async function migrate() {
  if (!isDatabaseConfigured()) {
    console.error(
      "MySQL is not configured. Copy .env.example to .env.local and set DB_* variables first."
    );
    process.exit(1);
  }

  const env = getServerEnv();
  const schemaPath = path.join(process.cwd(), "database", "schema.sql");
  const sql = await readFile(schemaPath, "utf8");

  const connection = await mysql.createConnection({
    ...(env.DATABASE_URL
      ? { uri: env.DATABASE_URL }
      : {
          host: env.DB_HOST,
          port: env.DB_PORT,
          user: env.DB_USER,
          password: env.DB_PASSWORD,
          database: env.DB_NAME,
          ssl: env.DB_SSL ? { rejectUnauthorized: true } : undefined,
        }),
    multipleStatements: true,
  });

  try {
    await connection.query(sql);
    console.log("EvalAI MySQL schema migrated successfully (12 core tables + password_reset_tokens).");
  } finally {
    await connection.end();
  }
}

migrate().catch((error) => {
  console.error("Migration failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
