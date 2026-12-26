import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { creditEvent, operation, paper, paperVersion, profile, subscription } from "../src/lib/db/app-schema";
import { member, organization, user } from "../src/lib/db/auth-schema";
import { SAMPLE_PAPER } from "../src/lib/sample-paper";

const TEACHERS = 40;
const PAPERS = 10;

function socket() {
  const host = process.env.PGHOST;
  const port = Number(process.env.PGPORT);
  if (process.env.DATABASE_URL || !host?.startsWith("/") || !Number.isSafeInteger(port) || !existsSync(`${host}/.s.PGSQL.${port}`)) {
    throw new Error("Use only a disposable local PostgreSQL socket. Set PGHOST and PGPORT and unset DATABASE_URL.");
  }
  return { host, port };
}

async function seed(db: ReturnType<typeof drizzle>) {
  await db.insert(organization).values({ id: "dept", name: "Business", slug: "business", createdAt: new Date() });
  for (let t = 0; t < TEACHERS; t++) {
    const userId = "teacher-" + t;
    await db.insert(user).values({ id: userId, name: "Áine O'Neill £" + t, email: `teacher${t}@example.invalid` });
    await db.insert(profile).values({ userId, subjects: ["ccea-business:AS"], onboarded: true });
    if (t < 5) await db.insert(member).values({ id: "member-" + t, organizationId: "dept", userId, role: t ? "member" : "owner", createdAt: new Date() });
    const papers = await db.insert(paper).values(Array.from({ length: PAPERS }, (_, n) => ({
      userId, title: "Drill paper " + n, kind: "class-test" as const, status: "ready" as const, content: SAMPLE_PAPER,
      request: { subject: "ccea-business", unit: "AS 1", board: "CCEA", topics: ["Motivation"], kind: "class-test" as const, level: "AS" as const, minutes: 30, marks: 20, includeModelAnswers: false },
    }))).returning({ id: paper.id });
    await db.insert(paperVersion).values(papers.map(({ id }) => ({ paperId: id, label: "Made by SetAndMark", content: SAMPLE_PAPER })));
    await db.insert(creditEvent).values(papers.map(({ id }) => ({ userId, paperId: id, amount: 2, reason: "paper:class-test" })));
  }
  await db.insert(subscription).values({ referenceId: "teacher-0", referenceType: "user", plan: "pro", status: "active" });
  await db.insert(operation).values({ key: "writer-switch", state: "on" });
}

async function fingerprint(pool: Pool) {
  const db = drizzle(pool);
  const tables = await db.execute<{ schema: string; name: string }>(sql`select table_schema as schema, table_name as name from information_schema.tables where table_schema in ('public', 'drizzle') and table_type = 'BASE TABLE' order by 1, 2`);
  const result: Record<string, string> = {};
  for (const { schema, name } of tables.rows) {
    const rows = await db.execute<{ row: string }>(sql`select t::text as row from ${sql.identifier(schema)}.${sql.identifier(name)} t order by 1`);
    result[`${schema}.${name}`] = rows.rows.length + ":" + createHash("sha256").update(rows.rows.map((r) => r.row).join("\n")).digest("hex");
  }
  const shape = await db.execute<{ row: string }>(sql`select indexdef as row from pg_indexes where schemaname = 'public' union all select conrelid::regclass || ' ' || conname || ' ' || pg_get_constraintdef(oid) from pg_constraint where connamespace = 'public'::regnamespace order by 1`);
  result["indexes and constraints"] = shape.rows.length + ":" + createHash("sha256").update(shape.rows.map((r) => r.row).join("\n")).digest("hex");
  return result;
}

async function drill() {
  const { host, port } = socket();
  const id = crypto.randomUUID().replaceAll("-", "");
  const names = { source: "setwise_drill_a_" + id, target: "setwise_drill_b_" + id };
  const folder = mkdtempSync(join(tmpdir(), "setwise-drill-"));
  const file = join(folder, "backup.dump");
  const admin = new Pool({ host, port, database: "postgres" });
  const source = new Pool({ host, port, database: names.source });
  const target = new Pool({ host, port, database: names.target });
  const made: string[] = [];
  try {
    for (const name of [names.source, names.target]) {
      await drizzle(admin).execute(sql`create database ${sql.identifier(name)}`);
      made.push(name);
    }
    await migrate(drizzle(source), { migrationsFolder: "drizzle" });
    await seed(drizzle(source));
    const before = await fingerprint(source);
    execFileSync("pg_dump", ["--format=custom", "--no-owner", "--no-acl", "--host", host, "--port", String(port), "--file", file, names.source], { stdio: "inherit" });
    await drizzle(source).execute(sql`delete from paper`);
    const damaged = await fingerprint(source);
    if (damaged["public.paper"] === before["public.paper"]) throw new Error("The drill did not damage the original");
    const started = Date.now();
    execFileSync("pg_restore", ["--exit-on-error", "--single-transaction", "--no-owner", "--no-acl", "--host", host, "--port", String(port), "--dbname", names.target, file], { stdio: "inherit" });
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    await migrate(drizzle(target), { migrationsFolder: "drizzle" });
    const after = await fingerprint(target);
    const wrong = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((name) => before[name] !== after[name]);
    if (wrong.length) throw new Error("These did not match after the restore: " + wrong.join(", "));
    const rows = Object.entries(after).filter(([name]) => name !== "indexes and constraints").reduce((n, [, value]) => n + Number(value.split(":")[0]), 0);
    console.log(`Restored ${rows} rows in ${Object.keys(after).length - 1} tables from a ${(statSync(file).size / 1024).toFixed(0)} KB backup in ${seconds}s. Every row, index and constraint matches.`);
  } finally {
    await source.end();
    await target.end();
    for (const name of made) await drizzle(admin).execute(sql`drop database ${sql.identifier(name)}`);
    await admin.end();
    rmSync(folder, { recursive: true });
  }
}

drill().catch((error: Error) => { process.exitCode = 1; console.error("The restore drill failed.", error.message); });
