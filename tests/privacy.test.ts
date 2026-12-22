import { beforeAll, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";

const f = vi.hoisted(() => {
  process.env.PGLITE_DIR = "memory://";
  delete process.env.DATABASE_URL;
  delete process.env.RESEND_API_KEY;
  return { id: "demo-teacher", stripe: vi.fn(), google: vi.fn(), cookie: new Map<string, string>() };
});

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: () => new Headers(), cookies: async () => ({
  get: (key: string) => ({ value: f.cookie.get(key) }), set: (key: string, value: string) => f.cookie.set(key, value),
}) }));
vi.mock("@/lib/session", () => ({
  requireTeacher: async () => ({ user: { id: f.id }, dept: null }),
  requireUser: async () => ({ user: { id: f.id } }),
}));
vi.mock("@/lib/auth", () => ({ auth: { api: { getAccessToken: f.google } } }));
vi.mock("@/lib/stripe", () => ({ stripeConfigured: () => true, stripe: () => ({ checkout: { sessions: { retrieve: f.stripe } } }) }));
const { db, dbReady } = await import("@/lib/db");
const { account, member, organization, user } = await import("@/lib/db/auth-schema");
const { operation, subscription, paper, schoolClass } = await import("@/lib/db/app-schema");
const { getPaperFor, libraryPapers } = await import("@/lib/queries");
const { saveBranding } = await import("@/app/actions/school");
const { toggleTopic } = await import("@/app/actions/classes");
const { classroomStatus, googleToken, CLASSROOM_SCOPES } = await import("@/lib/google");
const { saveSettings } = await import("@/app/actions/profile");

beforeAll(async () => {
  await dbReady();
  await db.insert(user).values({ id: f.id, name: "Teacher", email: "person@example.invalid" });
  await db.insert(organization).values({ id: "dept", name: "Dept", slug: "dept", createdAt: new Date() });
}, 30000);

it("keeps the author's draft wording and private class out of shared results", async () => {
  const [group] = await db.insert(schoolClass).values({ name: "Private class", userId: f.id, board: "CCEA", level: "AS", subject: "ccea-business" }).returning();
  const [row] = await db.insert(paper).values({
    userId: f.id, title: "Test", status: "ready", kind: "quiz", classId: group.id,
    organizationId: "dept", sharedWithDepartment: true, hideMarkSchemeUntil: new Date(Date.now() + 50000),
    request: { board: "CCEA", subject: "ccea-business", level: "AS", unit: "AS 1", topics: ["Motivation"], minutes: 10, marks: 2, kind: "quiz", includeModelAnswers: true, className: group.name, classId: group.id, focus: "Private" },
    content: { title: "Test", unitLabel: "AS 1", instructions: [], minutes: 10, totalMarks: 2, caseStudies: [], questions: [{
      topic: "Motivation", commandWord: "State", number: 1, parts: [{ label: "(a)", marks: 2, answerLines: 2, text: "Current wording", originalText: "Private first draft" }],
      markScheme: [{ label: "(a)", marks: 2, guidance: ["Private key"] }], modelAnswer: "Private answer",
    }] },
  }).returning();
  const publicData = await getPaperFor(row.id, "viewer", "dept");
  expect(JSON.stringify(publicData)).toContain("Current wording");
  for (const output of [publicData, await libraryPapers("viewer", "dept", {})]) {
    expect(JSON.stringify(output)).not.toContain("Private");
    expect(JSON.stringify(output)).not.toContain(group.id);
  }
  expect(JSON.stringify(await getPaperFor(row.id, f.id))).toContain("Private first draft");
});

it("keeps simultaneous topic ticks without losing one", async () => {
  const [row] = await db.insert(schoolClass).values({ userId: f.id, name: "AS", board: "CCEA", level: "AS", subject: "ccea-business" }).returning();
  await Promise.all(["Motivation", "Quality management"].map(topic => toggleTopic(row.id, topic, true)));
  const [group] = await db.select().from(schoolClass).where(eq(schoolClass.id, row.id));
  expect(group.topicsCovered.sort()).toEqual(["Motivation", "Quality management"]);
});

it("refuses a crest with a PNG signature but no image and a forged scope", async () => {
  const form = new FormData();
  form.set("scope", "personal");
  form.set("crest", new Blob([Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10)], { type: "image/png" }), "false.png");
  expect(await saveBranding(undefined, form)).toHaveProperty("error");
  const invalid = new FormData();
  invalid.set("scope", "department");
  expect(await saveBranding(undefined, invalid)).toHaveProperty("error");
});

it("rejects made-up titles and subjects on direct settings submissions", async () => {
  const form = new FormData();
  form.set("title", "CEO");
  form.set("displayName", "Teacher");
  form.set("subjects", "forged:A2");
  expect(await saveSettings(undefined, form)).toHaveProperty("error");
});

it("does not ask for tokens with revoked scopes or use an expired token", async () => {
  await db.insert(account).values({ id: "google-account", accountId: "abc", providerId: "google", userId: f.id, scope: CLASSROOM_SCOPES.slice(1).join(" "), updatedAt: new Date() });
  expect(await classroomStatus(f.id)).toMatchObject({ connected: false });
  await expect(googleToken(f.id)).rejects.toThrow("expired");
  expect(f.google).not.toHaveBeenCalled();
  await db.update(account).set({ scope: CLASSROOM_SCOPES.join(" ") }).where(eq(account.userId, f.id));
  f.google.mockRejectedValue(new Error("revoked"));
  await expect(googleToken(f.id)).rejects.toThrow("expired");
});

it("blocks closure during active billing, a pending checkout or department ownership", async () => {
  const { prepareClosure } = await import("@/lib/account-closure");
  const [sub] = await db.insert(subscription).values({ referenceType: "user", referenceId: f.id, plan: "pro", status: "active" }).returning();
  await expect(prepareClosure(f.id)).rejects.toThrow(/subscription/i);
  await db.update(subscription).set({ status: "canceled" }).where(eq(subscription.id, sub.id));
  const key = "checkout:user:" + f.id;
  await db.insert(operation).values({ key, state: "checkout", externalId: "cs_test" });
  f.stripe.mockResolvedValue({ status: "open" });
  await expect(prepareClosure(f.id)).rejects.toThrow(/checkout/i);
  f.stripe.mockResolvedValue({ status: "expired" });
  const [m] = await db.insert(member).values({ id: "owner", organizationId: "dept", userId: f.id, role: "owner", createdAt: new Date() }).returning();
  await expect(prepareClosure(f.id)).rejects.toThrow(/ownership/i);
  await db.update(member).set({ role: "member" }).where(eq(member.id, m.id));
  await prepareClosure(f.id);
  expect((await db.select().from(operation).where(eq(operation.key, key)))[0].state).toBe("closing");
});

it("isolates development links by browser and suppresses the outbox in production", async () => {
  const { sendEmail, browserLink } = await import("@/lib/email/send");
  const email = { subject: "Link", html: "", text: "", to: "one@example.invalid", devLink: "https://example.invalid/one" };
  await sendEmail(email, true);
  const cookies = new Map(f.cookie);
  f.cookie.clear();
  expect(await browserLink()).toBeNull();
  await sendEmail({ ...email, to: "two@example.invalid", devLink: "https://example.invalid/two" }, true);
  f.cookie = cookies;
  expect((await browserLink())?.to).toBe(email.to);
  vi.stubEnv("NODE_ENV", "production");
  try {
    expect(await browserLink()).toBeNull();
    await expect(sendEmail(email, true)).rejects.toThrow("unavailable");
  } finally {
    vi.unstubAllEnvs();
  }
});

it("rejects stale or narrowed tokens even when a provider returns a token string", async () => {
  const id = "connected";
  await db.insert(user).values({ id, email: id + "@example.invalid", name: "Connected" });
  await db.insert(account).values({ id, userId: id, accountId: "test", providerId: "google", scope: CLASSROOM_SCOPES.join(" "), updatedAt: new Date() });
  f.google.mockResolvedValueOnce({ accessToken: "old", accessTokenExpiresAt: new Date(0) });
  await expect(googleToken(id)).rejects.toThrow("expired");
  f.google.mockResolvedValueOnce({ accessToken: "narrowed", scopes: CLASSROOM_SCOPES.slice(1) });
  await expect(googleToken(id)).rejects.toThrow("expired");
  f.google.mockResolvedValueOnce({ accessToken: "new", scopes: CLASSROOM_SCOPES, accessTokenExpiresAt: new Date(Date.now() + 3600000) });
  await expect(googleToken(id)).resolves.toBe("new");
});

it("never schedules a mark scheme at a skipped or ambiguous local hour", async () => {
  const { londonToUtc } = await import("@/lib/google");
  expect(londonToUtc("2027-03-28", "01:30").getTime()).toBeNaN();
  expect(londonToUtc("2027-10-31", "01:30").getTime()).toBeNaN();
  expect(londonToUtc("2027-03-28", "09:00").toISOString()).toBe("2027-03-28T08:00:00.000Z");
  expect(londonToUtc("2027-10-31", "09:00").toISOString()).toBe("2027-10-31T09:00:00.000Z");
  expect(londonToUtc("2027-05-02", "00:15").toISOString()).toBe("2027-05-01T23:15:00.000Z");
});
