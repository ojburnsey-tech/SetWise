import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { Pool } from "pg";
import * as authSchema from "./auth-schema";
import * as appSchema from "./app-schema";
import { claimFolder } from "./local-folder";

export const schema = { ...authSchema, ...appSchema };

export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;

type Holder = { db?: DB; ready?: Promise<void>; usingPglite?: boolean };

const g = globalThis as unknown as { __setwiseDb?: Holder };
const holder: Holder = (g.__setwiseDb ??= {});

function create(): DB {
  const url = process.env.DATABASE_URL;
  if (url) {
    const pool = new Pool({ connectionString: url, max: 5 });
    holder.usingPglite = false;
    holder.ready = Promise.resolve();
    return drizzlePg(pool, { schema }) as unknown as DB;
  }
  if (process.env.NODE_ENV === "production" && process.env.SETWISE_ALLOW_PGLITE !== "1") {
    throw new Error("DATABASE_URL is not set");
  }
  const dir = process.env.NEXT_PHASE === "phase-production-build" ? "memory://" : (process.env.PGLITE_DIR ?? ".data/pglite").replace(/^file:\/\//, "");
  if (!dir.includes("://") && !claimFolder(dir)) {
    holder.usingPglite = true;
    holder.ready = Promise.resolve();
    return drizzlePglite.mock({ schema }) as unknown as DB;
  }
  const client = new PGlite(dir);
  const db = drizzlePglite(client, { schema });
  holder.usingPglite = true;
  holder.ready = (async () => {
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    await migrate(db, { migrationsFolder: "drizzle" });
  })();
  return db as unknown as DB;
}

export const db: DB = (holder.db ??= create());

export function dbReady() {
  return holder.ready ?? Promise.resolve();
}

export function isLocalDatabase() {
  return holder.usingPglite === true;
}
