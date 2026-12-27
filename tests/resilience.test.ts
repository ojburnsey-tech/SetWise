import { eq, sql } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const f = vi.hoisted(() => {
  delete process.env.DATABASE_URL;
  const name = process.env.SETWISE_ISOLATED_PG;
  if (name) {
    const { PGHOST, PGPORT } = process.env;
    if (!/^setwise_test_[a-f0-9]{32}$/.test(name) || !PGHOST?.startsWith("/") || !PGPORT || !/^\d+$/.test(PGPORT)) throw new Error("Expected a new local test database");
    process.env.DATABASE_URL = `postgresql:///${name}?host=${encodeURIComponent(PGHOST)}&port=${PGPORT}`;
  }
  process.env.PGLITE_DIR = "memory://";
  process.env.ANTHROPIC_API_KEY = "dummy";
  process.env.STRIPE_WEBHOOK_SECRET = "local-only";
  process.env.STRIPE_PRICE_PRO = "price_pro";
  process.env.STRIPE_PRICE_SCHOOL_SEAT = "price_school";
  Object.assign(process.env, {
    LEGAL_NAME: "Example Trader", LEGAL_ADDRESS: "1 Example Street, Belfast", LEGAL_PHONE: "028 9000 0000", LEGAL_ICO_NUMBER: "ZA000000",
    LEGAL_DATABASE_HOST: "Example Host", LEGAL_DATABASE_REGION: "United Kingdom", NEXT_PUBLIC_SUPPORT_EMAIL: "help@example.invalid",
  });
  return {
    teacher: "", dept: "", join: vi.fn(), invite: vi.fn(), email: vi.fn(), create: vi.fn(), retrieve: vi.fn(),
    portal: vi.fn(), remote: vi.fn(), update: vi.fn(), after: vi.fn(), signal: vi.fn(),
  };
});
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/server", () => ({ after: f.after }));
vi.mock("next/navigation", () => ({ redirect: (url: string) => { throw new Error(url); } }));
vi.mock("@/lib/session", () => ({
  requireTeacher: async () => ({ user: { id: f.teacher, email: "teacher@example.invalid" }, dept: f.dept ? { org: { id: f.dept }, role: "owner" } : null }),
  isDepartmentAdmin: async () => true,
}));
vi.mock("@/lib/email/send", () => ({ sendEmail: f.email }));
vi.mock("@/lib/auth", () => ({ auth: { api: { createOrganization: f.join, createInvitation: f.invite } } }));
vi.mock("@/lib/ai/demo", async original => ({ ...await original<typeof import("@/lib/ai/demo")>(), sleep: async () => {} }));
vi.mock("@/lib/stripe", () => ({
  stripeConfigured: () => true,
  stripe: () => ({
    checkout: { sessions: { create: f.create, retrieve: f.retrieve } },
    billingPortal: { sessions: { create: f.portal } },
    subscriptions: { retrieve: f.remote, update: f.update },
    webhooks: { constructEventAsync: f.signal },
  }),
}));

const { db, dbReady } = await import("@/lib/db");
const { user, member, organization, invitation } = await import("@/lib/db/auth-schema");
const { paper, paperVersion, creditEvent, creditRequest, departmentSettings, subscription } = await import("@/lib/db/app-schema");
const { createPaper, makeVersionB, remake, report, editPart } = await import("@/app/actions/papers");
const { getUsage, spend, failRemake, currentMonth } = await import("@/lib/credits");
const { runGeneration } = await import("@/lib/ai/generate");
const { sweepStalled } = await import("@/lib/papers/stalled");
const { startCheckout, openPortal, cancelPro } = await import("@/app/actions/billing");
const { answerRequest, setMemberLimit } = await import("@/app/actions/department");
const { POST } = await import("@/app/api/stripe/webhook/route");

function form(fields: Record<string, string> = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

function choices() {
  return form({ requestId: crypto.randomUUID(), subjectLevel: "ccea-business:AS", unit: "AS 1", topics: "Motivation", minutes: "30", marks: "40", kind: "class-test" });
}

async function papers() {
  return db.select().from(paper).where(eq(paper.userId, f.teacher));
}

async function ready() {
  await expect(createPaper(undefined, choices())).rejects.toThrow(/^\/papers\//);
  const [p] = await papers();
  await runGeneration(p.id);
  return (await papers())[0];
}

async function team() {
  f.dept = crypto.randomUUID();
  await db.insert(organization).values({ id: f.dept, slug: f.dept, name: "Department", createdAt: new Date() });
  await db.insert(member).values({ id: crypto.randomUUID(), organizationId: f.dept, userId: f.teacher, role: "owner", createdAt: new Date() });
  await db.insert(departmentSettings).values({ organizationId: f.dept, memberLimits: { [f.teacher]: 100 } });
}

async function personal() {
  await db.insert(subscription).values({ referenceId: f.teacher, referenceType: "user", plan: "pro", status: "active", stripeSubscriptionId: "sub_old", stripeCustomerId: "cus_personal" });
}

function remote(id = "sub_old", status = "active", created = 50) {
  return { id, status, created, customer: "cus_personal", metadata: { referenceId: f.teacher, referenceType: "user" },
    items: { data: [{ price: { id: "price_pro" }, quantity: 1 }] }, cancel_at_period_end: false };
}

function notify() {
  return POST(new Request("https://example.invalid", { method: "POST", headers: { "stripe-signature": "stub" } }));
}

beforeAll(dbReady, 30000);
beforeEach(async () => {
  vi.resetAllMocks();
  f.teacher = crypto.randomUUID();
  f.dept = "";
  await db.insert(user).values({ id: f.teacher, name: "Teacher", email: f.teacher + "@example.invalid" });
  f.signal.mockResolvedValue({ type: "customer.subscription.updated", data: { object: { id: "sub_new" } } });
});

it("returns the same paper and debit if the browser retries after a lost redirect", async () => {
  const data = choices();
  const result = await Promise.all([1, 2, 3].map(() => createPaper(undefined, data).catch(e => e.message)));
  const rows = await papers();
  expect(rows).toHaveLength(1);
  expect(new Set(result)).toEqual(new Set(["/papers/" + rows[0].id]));
  expect((await getUsage(f.teacher)).weekly.used).toBe(2);
});

it("replays a variant once and never remakes twice for the same action", async () => {
  await personal();
  const p = await ready();
  const data = form({ requestId: crypto.randomUUID(), newBusiness: "on" });
  const result = await Promise.all([1, 2].map(() => makeVersionB(p.id, data).catch(e => e.message)));
  expect(new Set(result).size).toBe(1);
  const key = crypto.randomUUID();
  await Promise.all([1, 2].map(() => remake(p.id, 1, "same", key)));
  expect((await getUsage(f.teacher)).weekly.used).toBe(5);
  expect(await db.select().from(paperVersion).where(eq(paperVersion.paperId, p.id))).toHaveLength(2);
});

it("holds the teacher's newer wording when a second tab saves an old copy", async () => {
  const p = await ready();
  const part = p.content!.questions[0].parts[0];
  await editPart(p.id, 1, part.label, "First edit", part.text);
  const result = await editPart(p.id, 1, part.label, "Old tab", part.text);
  expect(result).toMatchObject({ error: expect.stringMatching(/changed/) });
  expect((await papers())[0].content!.questions[0].parts[0].text).toBe("First edit");
});

it("refuses stale remake and report buttons before spending or replacing an edited question", async () => {
  const p = await ready();
  const { editorVersion } = await import("@/lib/studio/revise");
  const before = editorVersion(p);
  const part = p.content!.questions[0].parts[0];
  await editPart(p.id, 1, part.label, "Updated wording", part.text);
  const used = (await getUsage(f.teacher)).weekly.used;
  await expect(remake(p.id, 1, "same", crypto.randomUUID(), before)).resolves.toMatchObject({ error: expect.stringMatching(/changed/) });
  await expect(report(p.id, 1, ["Wrong fact"], "", true, before)).resolves.toMatchObject({ error: expect.stringMatching(/changed/) });
  expect((await getUsage(f.teacher)).weekly.used).toBe(used);
  expect((await papers())[0].content!.questions[0].parts[0].text).toBe("Updated wording");
});

it("keeps publication and its history after Resend fails", async () => {
  await personal();
  const p = await ready();
  const [copy] = await db.insert(paper).values({ userId: f.teacher, title: "Another", request: p.request, kind: p.kind }).returning();
  await db.insert(creditEvent).values({ userId: f.teacher, amount: 2, reason: "paper:class-test", paperId: copy.id });
  f.email.mockRejectedValue(new Error("simulated delivery failure"));
  await runGeneration(copy.id);
  expect(f.email).toHaveBeenCalledOnce();
  expect((await papers()).find(x => x.id === copy.id)?.status).toBe("ready");
  expect(await db.select().from(paperVersion).where(eq(paperVersion.paperId, copy.id))).toHaveLength(1);
  expect((await getUsage(f.teacher)).weekly.used).toBe(4);
});

it("rolls back a database failure between saving a paper and charging it", async () => {
  await expect(spend({ userId: f.teacher, amount: 2, reason: "paper:class-test" }, async tx => {
    await tx.insert(paper).values({ userId: f.teacher, title: "Interrupted", kind: "class-test", request: { board: "CCEA", subject: "ccea-business", level: "AS", unit: "AS 1", topics: ["Motivation"], minutes: 30, marks: 20, includeModelAnswers: false, kind: "class-test" } });
    await tx.execute(sql`select 1 / 0`);
    return { result: null };
  })).rejects.toThrow();
  expect(await papers()).toHaveLength(0);
  expect((await getUsage(f.teacher)).remaining).toBe(3);
});

it("rolls back a failed history write and returns only the remake debit", async () => {
  const p = await ready();
  await db.execute(sql`create function test_reject_history() returns trigger language plpgsql as $$ begin raise exception 'simulated interruption'; end $$`);
  await db.execute(sql`create trigger reject_write before insert on paper_version for each row execute function test_reject_history()`);
  try {
    expect(await remake(p.id, 1, "same")).toHaveProperty("error");
    expect((await papers())[0].content).toEqual(p.content);
    expect((await getUsage(f.teacher)).weekly.used).toBe(2);
  } finally {
    await db.execute(sql`drop trigger reject_write on paper_version`);
  }
});

it("releases a stranded remake and ignores late duplicate failures", async () => {
  const p = await ready();
  const [debit] = await db.insert(creditEvent).values({ userId: f.teacher, amount: 1, reason: "remake", paperId: p.id, pending: true, createdAt: new Date(Date.now() - 420000) }).returning();
  await Promise.all([sweepStalled(), failRemake(debit.id), failRemake(debit.id)]);
  expect((await getUsage(f.teacher)).weekly.used).toBe(2);
  expect((await papers())[0].content).toEqual(p.content);
});

it("never bills a department for personal work done before it subscribed", async () => {
  await team();
  await ready();
  await db.insert(subscription).values({ referenceId: f.dept, referenceType: "organization", plan: "school", status: "active", seats: 1 });
  expect((await getUsage(f.teacher, f.dept)).department?.used).toBe(0);
});

it("applies a credit approval once and retains simultaneous head adjustments", async () => {
  await team();
  await db.insert(subscription).values({ referenceId: f.dept, referenceType: "organization", plan: "school", status: "active", seats: 5 });
  const [r] = await db.insert(creditRequest).values({ organizationId: f.dept, userId: f.teacher, amount: 25 }).returning();
  await Promise.all([answerRequest(r.id, true), answerRequest(r.id, true), setMemberLimit(f.teacher, 20), setMemberLimit(f.teacher, 30)]);
  const [settings] = await db.select().from(departmentSettings).where(eq(departmentSettings.organizationId, f.dept));
  expect(settings.memberLimits[f.teacher]).toBe(175);
});

it("counts pending invitations when buying School seats", async () => {
  await team();
  await db.insert(invitation).values({ id: crypto.randomUUID(), organizationId: f.dept, email: "other@example.invalid", inviterId: f.teacher, expiresAt: new Date(Date.now() + 1000000) });
  await expect(startCheckout(form({ agree: "on", plan: "school", seats: "1" }))).rejects.toThrow("/plans?seats=1");
  expect(f.create).not.toHaveBeenCalled();
});

it("opens the requested School portal even where the head has their own subscription", async () => {
  await team();
  await personal();
  await db.insert(subscription).values({ referenceId: f.dept, referenceType: "organization", plan: "school", status: "active", seats: 1, stripeCustomerId: "cus_team" });
  f.portal.mockResolvedValue({ url: "https://example.invalid" });
  await expect(openPortal("organization")).rejects.toThrow("https://example.invalid");
  expect(f.portal).toHaveBeenCalledWith(expect.objectContaining({ customer: "cus_team" }));
});

it("keeps the original plan and returns an actionable message during a Stripe outage", async () => {
  await personal();
  f.update.mockRejectedValue(new Error("offline"));
  await expect(cancelPro(form())).rejects.toThrow("/plans?unavailable=1");
  const [s] = await db.select().from(subscription).where(eq(subscription.referenceId, f.teacher));
  expect(s.cancelAtPeriodEnd).toBe(false);
  expect(s.status).toBe("active");
});

it("uses the same Stripe key if the checkout response goes missing", async () => {
  f.create.mockRejectedValueOnce(new Error("no reply")).mockResolvedValueOnce({ id: "cs_1", url: "https://example.invalid" });
  await expect(startCheckout(form({ agree: "on", plan: "pro" }))).rejects.toThrow("/plans?unavailable=1");
  await expect(startCheckout(form({ agree: "on", plan: "pro" }))).rejects.toThrow("https://example.invalid");
  expect(f.create.mock.calls[0][1].idempotencyKey).toBe(f.create.mock.calls[1][1].idempotencyKey);
});

it("returns a retryable webhook failure on a Stripe outage then accepts the same event", async () => {
  await personal();
  f.remote.mockRejectedValueOnce(new Error("offline")).mockImplementation(async id => remote(id, id === "sub_old" ? "canceled" : "active", id === "sub_old" ? 50 : 51));
  expect((await notify()).status).toBe(503);
  expect((await notify()).status).toBe(200);
  expect((await notify()).status).toBe(200);
  const rows = await db.select().from(subscription).where(eq(subscription.referenceId, f.teacher));
  expect(rows).toHaveLength(1);
  expect(rows[0].stripeSubscriptionId).toBe("sub_new");
});

it("reconciles a new live subscription created in the same second as the terminated one", async () => {
  await personal();
  f.remote.mockImplementation(async id => remote(id, id === "sub_old" ? "canceled" : "active"));
  await Promise.all([notify(), notify()]);
  const [s] = await db.select().from(subscription).where(eq(subscription.referenceId, f.teacher));
  expect(s.stripeSubscriptionId).toBe("sub_new");
});

it("shares the last two department credits among simultaneous requests without overspending", async () => {
  await team();
  const other = crypto.randomUUID();
  await db.insert(user).values({ id: other, name: "Colleague", email: other + "@example.invalid" });
  await db.insert(member).values({ id: crypto.randomUUID(), userId: other, organizationId: f.dept, role: "member", createdAt: new Date() });
  await db.insert(subscription).values({ referenceId: f.dept, referenceType: "organization", plan: "school", status: "active", seats: 2 });
  await db.insert(creditEvent).values({ userId: f.teacher, organizationId: f.dept, amount: 78, reason: "fixture", createdAt: currentMonth().start });
  const requests = Array.from({ length: 12 }, (_, i) => spend({
    userId: i % 2 ? other : f.teacher, organizationId: f.dept, amount: 1, reason: "test",
  }, async () => ({ result: "accepted" })));
  const results = await Promise.all(requests);
  expect(results.filter(r => r.ok)).toHaveLength(2);
  expect((await getUsage(other, f.dept)).department?.used).toBe(80);
});

it("refuses an invalid debit and keeps the allowance unchanged", async () => {
  for (const amount of [0, -2, 1.5, Infinity]) {
    await expect(spend({ userId: f.teacher, amount, reason: "bad" }, async () => ({ result: null }))).rejects.toThrow();
  }
  expect((await getUsage(f.teacher)).remaining).toBe(3);
});

it("rolls back a request approval with the limit change when the database write fails", async () => {
  await team();
  await db.insert(subscription).values({ referenceId: f.dept, referenceType: "organization", plan: "school", status: "active", seats: 5 });
  const [r] = await db.insert(creditRequest).values({ organizationId: f.dept, userId: f.teacher, amount: 25 }).returning();
  await db.execute(sql`create function test_reject_limit() returns trigger language plpgsql as $$ begin raise exception 'simulated interruption'; end $$`);
  await db.execute(sql`create trigger reject_limit before update on department_settings for each row execute function test_reject_limit()`);
  try {
    await expect(answerRequest(r.id, true)).rejects.toThrow();
    const [request] = await db.select().from(creditRequest).where(eq(creditRequest.id, r.id));
    expect(request.status).toBe("open");
  } finally {
    await db.execute(sql`drop trigger reject_limit on department_settings`);
  }
});

it("refuses an invalid webhook signature without reading Stripe data", async () => {
  f.signal.mockRejectedValue(new Error("invalid signature"));
  expect((await notify()).status).toBe(400);
  expect(f.remote).not.toHaveBeenCalled();
});

it("does not issue a second checkout when the prior uncertain attempt is past the replay window", async () => {
  const { operation } = await import("@/lib/db/app-schema");
  await db.insert(operation).values({ key: "checkout:user:" + f.teacher, state: "creating", externalId: crypto.randomUUID(), units: 1, expiresAt: new Date(0) });
  await expect(startCheckout(form({ agree: "on", plan: "pro" }))).rejects.toThrow("/plans?existing=1");
  expect(f.create).not.toHaveBeenCalled();
});

it("locks out new charges, free reports and ownership transfers during approved closure", async () => {
  const { prepareClosure } = await import("@/lib/account-closure");
  const { report } = await import("@/app/actions/papers");
  const { transferDepartment } = await import("@/app/actions/department");
  const p = await ready();
  const retiring = f.teacher;
  f.teacher = crypto.randomUUID();
  await db.insert(user).values({ id: f.teacher, name: "Head", email: f.teacher + "@example.invalid" });
  await team();
  const id = crypto.randomUUID();
  await db.insert(member).values({ id, organizationId: f.dept, userId: retiring, role: "admin", createdAt: new Date() });
  await prepareClosure(retiring);
  await transferDepartment(id, form({ confirm: "on" }));
  expect((await db.select().from(member).where(eq(member.id, id)))[0].role).toBe("admin");
  f.teacher = retiring;
  const attempt = await spend({ userId: retiring, amount: 1, reason: "remake" }, async () => ({ result: "accepted" }));
  expect(attempt.ok).toBe(false);
  expect(await report(p.id, 1, ["Wrong fact"], "", true)).toMatchObject({ error: expect.stringMatching(/closing/) });
});

it("preserves only net team use on closure and never double counts a partial closure", async () => {
  const { prepareClosure } = await import("@/lib/account-closure");
  const { operation } = await import("@/lib/db/app-schema");
  await team();
  await db.insert(subscription).values({ referenceType: "organization", referenceId: f.dept, plan: "school", seats: 2, status: "active" });
  const retiring = crypto.randomUUID();
  await db.insert(user).values({ id: retiring, name: "Member", email: retiring + "@example.invalid" });
  const now = currentMonth();
  await db.insert(creditEvent).values([3, 2, -2].map(amount => ({ userId: retiring, amount, organizationId: f.dept, reason: "fixture" })));
  await db.insert(creditEvent).values({ userId: retiring, amount: 4, reason: "personal" });
  await db.insert(creditEvent).values({ userId: retiring, amount: 9, reason: "previous term", organizationId: f.dept, createdAt: new Date(now.start.getTime() - 1) });
  await prepareClosure(retiring);
  await prepareClosure(retiring);
  const receipts = (await db.select().from(operation).where(eq(operation.externalId, f.dept))).filter(r => r.state === "closed-pool");
  expect(receipts).toHaveLength(1);
  expect(receipts[0]).toMatchObject({ userId: null, units: 3, expiresAt: now.end });
  expect(JSON.stringify(receipts)).not.toContain(retiring);
  expect((await getUsage(f.teacher, f.dept)).department?.used).toBe(3);
  await db.transaction(async tx => {
    await tx.update(creditEvent).set({ organizationId: null }).where(eq(creditEvent.userId, retiring));
    await tx.update(operation).set({ key: sql`'detached:' || ${operation.key}` }).where(eq(operation.userId, retiring));
    expect((await getUsage(f.teacher, f.dept, tx)).department?.used).toBe(3);
    tx.rollback();
  }).catch(error => { if (error.message !== "Rollback") throw error; });
});

it("prevents a new headship while closure is in progress", async () => {
  const { prepareClosure } = await import("@/lib/account-closure");
  const { createDepartment } = await import("@/app/actions/department");
  await prepareClosure(f.teacher);
  const result = await createDepartment(undefined, form({ name: "Science" }));
  expect(result?.error).toBeTruthy();
  expect(f.join).not.toHaveBeenCalled();
});

it("reserves department creation once under simultaneous requests", async () => {
  const { createDepartment } = await import("@/app/actions/department");
  f.join.mockImplementation(async () => {
    await new Promise(resolve => setTimeout(resolve, 20));
    const id = crypto.randomUUID();
    await db.insert(organization).values({ id, slug: id, name: "Team", createdAt: new Date() });
    await db.insert(member).values({ id: crypto.randomUUID(), organizationId: id, userId: f.teacher, role: "owner", createdAt: new Date() });
    return { id };
  });
  const results = await Promise.allSettled(Array.from({ length: 3 }, () => createDepartment(undefined, form({ name: "Team" }))));
  expect(f.join).toHaveBeenCalledTimes(1);
  expect(results.filter(r => r.status === "rejected" && r.reason.message === "/department")).toHaveLength(1);
  expect((await db.select().from(member).where(eq(member.userId, f.teacher)))).toHaveLength(1);
});

it("rejects a mixed invalid invitation list before sending and only invites each address once", async () => {
  const { inviteTeacher } = await import("@/app/actions/department");
  await team();
  const bad = await inviteTeacher(undefined, form({ emails: "a@example.invalid, b@@" }));
  expect(bad?.error).toBeTruthy();
  expect(f.invite).not.toHaveBeenCalled();
  const tooMany = Array.from({ length: 21 }, (_, i) => i + "@example.invalid").join(", ");
  expect((await inviteTeacher(undefined, form({ emails: tooMany })))?.error).toBeTruthy();
  expect(f.invite).not.toHaveBeenCalled();
  await inviteTeacher(undefined, form({ emails: "A@example.invalid, a@example.invalid" }));
  expect(f.invite).toHaveBeenCalledTimes(1);
});

it("keeps a quiz to 40 marks, and charges nothing for a bigger one", async () => {
  await personal();
  const quiz = (marks: string) => {
    const data = choices();
    data.set("kind", "quiz");
    data.set("marks", marks);
    return data;
  };
  await expect(createPaper(undefined, quiz("41"))).resolves.toMatchObject({ error: expect.stringMatching(/up to 40 marks/) });
  expect(await papers()).toHaveLength(0);
  await expect(createPaper(undefined, quiz("40"))).rejects.toThrow(/^\/papers\//);
  const bigger = quiz("41");
  bigger.set("kind", "class-test");
  await expect(createPaper(undefined, bigger)).rejects.toThrow(/^\/papers\//);
});

it("does not report an earlier paper as the result of a different request in the same form", async () => {
  const choicesA = choices();
  await expect(createPaper(undefined, choicesA)).rejects.toThrow(/^\/papers\//);
  choicesA.set("title", "Thursday practice");
  await expect(createPaper(undefined, choicesA)).resolves.toMatchObject({ error: expect.stringMatching(/new form/) });
  const [row] = await papers();
  expect(row.title).not.toBe("Thursday practice");
  expect((await getUsage(f.teacher)).weekly.used).toBe(2);
});

it("does not reopen the wrong Version B after its choices change", async () => {
  await personal();
  const p = await ready();
  const data = form({ requestId: crypto.randomUUID(), newBusiness: "on" });
  await expect(makeVersionB(p.id, data)).rejects.toThrow(/^\/papers\/[\w-]+$/);
  data.set("newFigures", "on");
  await expect(makeVersionB(p.id, data)).rejects.toThrow(/limit=retry/);
  expect(await papers()).toHaveLength(2);
});

describe("what each plan includes", () => {
  const big = (kind: string, marks: string) => { const data = choices(); data.set("kind", kind); data.set("marks", marks); return data; };

  it("keeps booklets and mocks for paying teachers and charges by size", async () => {
    expect(await createPaper(undefined, big("booklet", "60"))).toEqual({ pro: true });
    expect(await createPaper(undefined, big("mock", "80"))).toEqual({ pro: true });
    expect(await papers()).toHaveLength(0);
    await personal();
    await expect(createPaper(undefined, big("booklet", "60"))).rejects.toThrow(/^\/papers\//);
    expect((await getUsage(f.teacher)).weekly).toMatchObject({ used: 3, limit: 15 });
  });

  it("says when a paper is bigger than the whole allowance", async () => {
    expect(await createPaper(undefined, big("class-test", "80"))).toMatchObject({ limit: { cost: 4, most: 3, remaining: 3 } });
  });

  it("charges a Version B the same as its original", async () => {
    await personal();
    await expect(createPaper(undefined, big("class-test", "40"))).rejects.toThrow(/^\/papers\//);
    const [p] = await papers();
    await runGeneration(p.id);
    await expect(makeVersionB(p.id, form({ requestId: crypto.randomUUID(), newBusiness: "on" }))).rejects.toThrow(/^\/papers\//);
    expect((await getUsage(f.teacher)).weekly.used).toBe(4);
  });

  it("sizes the School pool by paid places and ignores limits left above it", async () => {
    await team();
    await db.insert(subscription).values({ referenceId: f.dept, referenceType: "organization", plan: "school", status: "active", seats: 2 });
    expect(await getUsage(f.teacher, f.dept)).toMatchObject({ plan: "school", remaining: 80, department: { limit: 80, myLimit: 80 } });
    await db.update(subscription).set({ status: "canceled" }).where(eq(subscription.referenceId, f.dept));
    expect(await getUsage(f.teacher, f.dept)).toMatchObject({ plan: "free", remaining: 3 });
  });

  it("refuses a template, a crest and Classroom posting on Free", async () => {
    const { saveTemplate } = await import("@/app/actions/templates");
    const { saveBranding } = await import("@/app/actions/school");
    const { postToClassroom } = await import("@/app/actions/classroom");
    const locked = { error: expect.stringMatching(/part of Pro and School/) };
    expect(await saveTemplate(undefined, form({ name: "Mine" }))).toMatchObject(locked);
    const crest = form({ scope: "personal", schoolName: "Test" });
    crest.set("crest", new File([new Uint8Array(20)], "crest.png", { type: "image/png" }));
    expect(await saveBranding(undefined, crest)).toMatchObject(locked);
    expect(await saveBranding(undefined, form({ scope: "personal", schoolName: "Test" }))).toEqual({ ok: true });
    expect(await postToClassroom("any", undefined, form())).toMatchObject(locked);
  });

  it("opens everything in a demo copy, where papers cost nothing", async () => {
    vi.stubEnv("DEMO_LIMITS", "off");
    try {
      expect((await getUsage(f.teacher)).remaining).toBe(120);
      await expect(createPaper(undefined, big("booklet", "60"))).rejects.toThrow(/^\/papers\//);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
