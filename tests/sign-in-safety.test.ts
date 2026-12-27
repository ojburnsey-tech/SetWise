import { eq } from "drizzle-orm";
import { beforeAll, expect, it, vi } from "vitest";

vi.hoisted(() => {
  process.env.PGLITE_DIR = "memory://";
  delete process.env.DATABASE_URL;
  process.env.BETTER_AUTH_SECRET = "test-only-0123456789abcdef0123456789abcdef";
  process.env.BETTER_AUTH_URL = "https://example.invalid";
  process.env.MICROSOFT_CLIENT_ID = "test";
  process.env.MICROSOFT_CLIENT_SECRET = "test";
  process.env.ADMIN_EMAILS = "head@example.invalid";
});
const visitor = vi.hoisted(() => ({ emailVerified: false }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ set() {}, get() {} }) }));
vi.mock("next/navigation", () => ({ redirect: (to: string) => { throw new Error("redirect " + to); } }));
const { auth } = await import("@/lib/auth");
const { db, dbReady } = await import("@/lib/db");
const { account, user } = await import("@/lib/db/auth-schema");
const { requireAdmin } = await import("@/lib/session");
const { checkSecret, fromScheduler, microsoftVerified } = await import("@/lib/sign-in-safety");
const { handleOAuthUserInfo } = await import("better-auth/oauth2");

beforeAll(async () => { await dbReady(); }, 30000);

async function microsoftSignIn(email: string, emailVerified: boolean) {
  const context = await auth.$context;
  const c = { context, headers: new Headers(), request: new Request("https://example.invalid"), setCookie() {}, setSignedCookie: async () => {}, getCookie: () => null };
  return handleOAuthUserInfo(c as never, {
    userInfo: { id: crypto.randomUUID(), email, name: "Someone", emailVerified },
    account: { providerId: "microsoft", accountId: crypto.randomUUID(), accessToken: "x" } as never,
  });
}

it("won't join a Microsoft sign-in to an existing account unless the address is proven", async () => {
  const id = crypto.randomUUID();
  await db.insert(user).values({ id, name: "Real teacher", email: "teacher@example.invalid", emailVerified: true });
  expect((await microsoftSignIn("teacher@example.invalid", false)).error).toBe("account not linked");
  expect(await db.select().from(account).where(eq(account.userId, id))).toHaveLength(0);
  expect((await microsoftSignIn("teacher@example.invalid", true)).error).toBeNull();
  expect(await db.select().from(account).where(eq(account.userId, id))).toHaveLength(1);
});

it("reads Microsoft's proof of who owns the address", () => {
  for (const xms_edov of [true, 1, "1", "true"]) expect(microsoftVerified({ xms_edov })).toBe(true);
  for (const xms_edov of [undefined, null, false, 0, "0", "false", "yes"]) expect(microsoftVerified({ xms_edov })).toBe(false);
});

it("keeps the admin pages for a proven address", async () => {
  vi.spyOn(auth.api, "getSession").mockImplementation((async () => ({ user: { id: "a", email: "head@example.invalid", emailVerified: visitor.emailVerified } })) as never);
  await expect(requireAdmin()).rejects.toThrow("redirect /dashboard");
  visitor.emailVerified = true;
  await expect(requireAdmin()).resolves.toBeTruthy();
});

it("refuses to start the live site with the example secret", () => {
  const BETTER_AUTH_SECRET = "change-me-to-a-long-random-string-0123456789";
  expect(() => checkSecret({ VERCEL_ENV: "production", BETTER_AUTH_SECRET })).toThrow();
  expect(() => checkSecret({ VERCEL_ENV: "production" })).toThrow();
  expect(() => checkSecret({ BETTER_AUTH_SECRET })).not.toThrow();
  expect(() => checkSecret({ VERCEL_ENV: "production", BETTER_AUTH_SECRET: "x".repeat(40) })).not.toThrow();
});

it("runs scheduled jobs only with the secret", () => {
  const ask = (authorization?: string) => fromScheduler(new Request("https://example.invalid", authorization ? { headers: { authorization } } : {}));
  delete process.env.CRON_SECRET;
  expect(ask("Bearer undefined")).toBe(false);
  process.env.CRON_SECRET = "right-secret-value";
  expect(ask()).toBe(false);
  expect(ask("Bearer wrong")).toBe(false);
  expect(ask("Bearer right-secret-value")).toBe(true);
});
