import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { claimFolder } from "@/lib/db/local-folder";

let root: string;
let dir: string;
let lock: string;

beforeEach(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), "setwise-folder-")));
  dir = join(root, "pglite");
  lock = dir + ".lock";
  expect(claimFolder(dir)).toBe(true);
});

afterEach(() => {
  vi.doUnmock("node:worker_threads");
  vi.unstubAllEnvs();
  vi.resetModules();
  delete (globalThis as { __setwiseDb?: unknown }).__setwiseDb;
  rmSync(root, { recursive: true, force: true });
});

it("claims the folder beside the saved papers, not inside them", () => {
  expect(readFileSync(lock, "utf8")).toBe(String(process.pid));
  expect(existsSync(join(dir, "pglite.lock"))).toBe(false);
});

it("refuses a folder that another running SetAndMark is using", async () => {
  const other = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore" });
  try {
    writeFileSync(lock, String(other.pid));
    expect(() => claimFolder(dir)).toThrow(`already running (process ${other.pid})`);
    expect(readFileSync(lock, "utf8")).toBe(String(other.pid));
  } finally {
    other.kill("SIGKILL");
  }
});

it("waits for a SetAndMark that is closing", () => {
  writeFileSync(lock, "999999999");
  vi.spyOn(process, "kill").mockImplementationOnce(() => true).mockImplementationOnce(() => true).mockImplementation(() => {
    throw Object.assign(new Error("gone"), { code: "ESRCH" });
  });
  expect(claimFolder(dir)).toBe(true);
  vi.restoreAllMocks();
});

it("gives a helper process started by the owner no access", () => {
  writeFileSync(lock, String(process.ppid));
  expect(claimFolder(dir)).toBe(false);
  expect(readFileSync(lock, "utf8")).toBe(String(process.ppid));
});

it("takes over after a crash, a restart of the computer or an unreadable lock", () => {
  const { pid } = spawnSync(process.execPath, ["-e", ""]);
  writeFileSync(lock, String(pid));
  claimFolder(dir);
  expect(readFileSync(lock, "utf8")).toBe(String(process.pid));

  writeFileSync(lock, String(process.ppid));
  utimesSync(lock, new Date(0), new Date(0));
  claimFolder(dir);
  expect(readFileSync(lock, "utf8")).toBe(String(process.pid));

  writeFileSync(lock, "");
  claimFolder(dir);
  expect(readFileSync(lock, "utf8")).toBe(String(process.pid));
});

it("never opens the saved papers from a worker thread", async () => {
  const unused = join(root, "worker");
  vi.resetModules();
  delete (globalThis as { __setwiseDb?: unknown }).__setwiseDb;
  vi.stubEnv("DATABASE_URL", "");
  vi.stubEnv("PGLITE_DIR", unused);
  vi.doMock("node:worker_threads", () => ({ isMainThread: false }));
  const { db, dbReady, isLocalDatabase } = await import("@/lib/db");
  await dbReady();
  expect(isLocalDatabase()).toBe(true);
  expect(existsSync(unused)).toBe(false);
  await expect(db.execute("select 1")).rejects.toThrow();
});
