import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

async function check() {
  const host = process.env.PGHOST;
  const port = Number(process.env.PGPORT);
  if (process.env.DATABASE_URL || !host?.startsWith("/") || !Number.isSafeInteger(port) || !existsSync(`${host}/.s.PGSQL.${port}`)) {
    throw new Error("Use only a disposable local PostgreSQL socket. Set PGHOST and PGPORT and unset DATABASE_URL.");
  }
  const name = "setwise_test_" + crypto.randomUUID().replaceAll("-", "");
  const admin = new Pool({ host, port, database: "postgres" });
  const pool = new Pool({ host, port, database: name });
  try {
    await drizzle(admin).execute(sql`create database ${sql.identifier(name)}`);
    await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
    console.log("Using a new local test database", name);
    execFileSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", "tests/resilience.test.ts", "tests/studio-"], {
      stdio: "inherit", env: {
        ...process.env, SETWISE_ISOLATED_PG: name, ANTHROPIC_API_KEY: "dummy", RESEND_API_KEY: "", STRIPE_SECRET_KEY: "",
      },
    });
  } finally {
    await pool.end();
    await admin.end();
  }
}

check().catch(() => { process.exitCode = 1; console.error("Could not complete the local PostgreSQL checks."); });
