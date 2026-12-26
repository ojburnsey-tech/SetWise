import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";

const f = vi.hoisted(() => {
  delete process.env.DATABASE_URL;
  process.env.PGLITE_DIR = "memory://";
  process.env.STRIPE_WEBHOOK_SECRET = "local-only";
  process.env.STRIPE_PRICE_PRO = "price_pro";
  process.env.STRIPE_PRICE_SCHOOL_SEAT = "price_school";
  process.env.CRON_SECRET = "cron";
  const legal = {
    LEGAL_NAME: "Example Trader", LEGAL_ADDRESS: "1 Example Street, Belfast", LEGAL_PHONE: "028 9000 0000", LEGAL_ICO_NUMBER: "ZA000000",
    LEGAL_DATABASE_HOST: "Example Host", LEGAL_DATABASE_REGION: "United Kingdom", NEXT_PUBLIC_SUPPORT_EMAIL: "help@example.invalid",
  };
  Object.assign(process.env, legal);
  return {
    legal, teacher: "", email: vi.fn(), create: vi.fn(), remote: vi.fn(), cancel: vi.fn(), invoices: vi.fn(), payments: vi.fn(), refund: vi.fn(), voided: vi.fn(), signal: vi.fn(),
  };
});
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/server", () => ({ connection: async () => {}, after: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: (url: string) => { throw new Error(url); } }));
vi.mock("@/lib/session", () => ({
  requireTeacher: async () => ({ user: { id: f.teacher, email: f.teacher + "@example.invalid" }, dept: null }),
  requireUser: async () => ({ user: { id: f.teacher, email: f.teacher + "@example.invalid" } }),
  isDepartmentAdmin: async () => true,
}));
vi.mock("@/lib/auth", () => ({ auth: { api: {} } }));
vi.mock("@/lib/email/send", () => ({ sendEmail: f.email }));
vi.mock("@/lib/stripe", () => ({
  stripeConfigured: () => true,
  stripe: () => ({
    checkout: { sessions: { create: f.create } },
    subscriptions: { retrieve: f.remote, cancel: f.cancel },
    invoices: { list: f.invoices, voidInvoice: f.voided },
    invoicePayments: { list: f.payments },
    refunds: { create: f.refund },
    webhooks: { constructEventAsync: f.signal },
  }),
}));

const { db, dbReady } = await import("@/lib/db");
const { user, organization, session, invitation } = await import("@/lib/db/auth-schema");
const { agreement, contract, legalNotice, subscription } = await import("@/lib/db/app-schema");
const contracts = await import("@/lib/contracts");
const { removeExpired } = await import("@/lib/retention");
const { startCheckout, withdrawPro } = await import("@/app/actions/billing");
const { completeOnboarding } = await import("@/app/actions/profile");
const { POST } = await import("@/app/api/stripe/webhook/route");
const { GET } = await import("@/app/api/cron/daily/route");
const { LEGAL_VERSION, legalReady } = await import("@/lib/legal/identity");
const { termsText } = await import("@/lib/legal/terms");
const { privacyText } = await import("@/lib/legal/privacy");
const { cancellingText } = await import("@/lib/legal/cancelling");
const { schoolTermsText, dataAgreementText } = await import("@/lib/legal/school");
const { safetyText } = await import("@/lib/legal/safety");
const { blocks } = await import("@/lib/legal/markdown");

const DAY = 86400000;
const ago = (days: number) => new Date(Date.now() - days * DAY);
const unix = (date: Date) => Math.floor(date.getTime() / 1000);

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

function remote(over: Record<string, unknown> = {}) {
  return {
    id: "sub_" + f.teacher, status: "active", created: unix(ago(1)), customer: "cus_" + f.teacher, cancel_at_period_end: false, canceled_at: null, ended_at: null, pause_collection: null,
    metadata: { referenceId: f.teacher, referenceType: "user", terms: LEGAL_VERSION, agreedAt: ago(1).toISOString(), buyer: f.teacher },
    items: { data: [{ price: { id: "price_pro", unit_amount: 799 }, quantity: 1, current_period_end: unix(new Date(Date.now() + 29 * DAY)) }] },
    ...over,
  };
}

const notify = () => POST(new Request("https://example.invalid", { method: "POST", headers: { "stripe-signature": "stub" } }));
const daily = () => GET(new Request("https://example.invalid", { headers: { authorization: "Bearer cron" } }));
const notices = () => db.select().from(legalNotice).where(eq(legalNotice.contractId, "sub_" + f.teacher));
const stored = async () => (await db.select().from(contract).where(eq(contract.id, "sub_" + f.teacher)))[0];

function paid() {
  f.invoices.mockResolvedValue({ data: [{ id: "in_1", status: "paid", amount_paid: 799 }] });
  f.payments.mockResolvedValue({ data: [{ id: "inpay_1", amount_paid: 799, payment: { payment_intent: "pi_1" } }] });
  f.cancel.mockResolvedValue(remote({ status: "canceled", canceled_at: unix(new Date()), ended_at: unix(new Date()) }));
  f.refund.mockResolvedValue({ id: "re_1" });
}

beforeAll(dbReady, 30000);
beforeEach(async () => {
  vi.resetAllMocks();
  Object.assign(process.env, f.legal);
  await db.delete(contract);
  f.teacher = crypto.randomUUID();
  await db.insert(user).values({ id: f.teacher, name: "Teacher", email: f.teacher + "@example.invalid" });
  f.signal.mockImplementation(async () => ({ type: "customer.subscription.updated", data: { object: { id: "sub_" + f.teacher } } }));
  f.remote.mockImplementation(async () => remote());
});

it("won't open checkout without agreement or before the business details are set", async () => {
  await expect(startCheckout(form({ plan: "pro" }))).rejects.toThrow("/plans/order?plan=pro&agree=1");
  delete process.env.LEGAL_ICO_NUMBER;
  expect(legalReady()).toBe(false);
  await expect(startCheckout(form({ plan: "pro", agree: "on" }))).rejects.toThrow("/plans?setup=1");
  expect(f.create).not.toHaveBeenCalled();
});

it("records what was agreed and sends the same order details on a retry", async () => {
  f.create.mockRejectedValueOnce(new Error("no reply")).mockResolvedValueOnce({ id: "cs_1", url: "https://example.invalid" });
  await startCheckout(form({ plan: "pro", agree: "on" })).catch(() => {});
  await startCheckout(form({ plan: "pro", agree: "on" })).catch(() => {});
  const [first, second] = f.create.mock.calls;
  expect(second).toEqual(first);
  expect(first[0].subscription_data.metadata).toMatchObject({ terms: LEGAL_VERSION, buyer: f.teacher });
  expect(first[0].custom_text.submit.message).toMatch(/£7\.99 every month until you cancel.*14 days/);
  expect(first[0].allow_promotion_codes).toBeUndefined();
  const rows = await db.select().from(agreement).where(eq(agreement.userId, f.teacher));
  expect(rows.map((r) => [r.document, r.version])).toEqual([["terms", LEGAL_VERSION]]);
});

it("emails one order confirmation with the full terms, however often Stripe calls", async () => {
  expect((await notify()).status).toBe(200);
  await notify();
  expect(f.email).toHaveBeenCalledOnce();
  const { text } = f.email.mock.calls[0][0];
  expect(text).toContain("Example Trader");
  expect(text).toContain("028 9000 0000");
  expect(text).toContain("TERMS OF USE");
  expect(text).toContain("Cancellation form".toUpperCase());
});

it("keeps an unsent notice and sends it from the daily job", async () => {
  f.email.mockRejectedValueOnce(new Error("offline"));
  await notify();
  expect((await notices())[0].sentAt).toBeNull();
  await db.update(legalNotice).set({ claimedAt: ago(1) });
  expect((await daily()).status).toBe(200);
  expect((await notices())[0].sentAt).not.toBeNull();
  expect(f.email).toHaveBeenCalledTimes(2);
});

it("doesn't treat a pilot subscription without agreed terms as an order", async () => {
  f.remote.mockImplementation(async () => remote({ metadata: { referenceId: f.teacher, referenceType: "user" } }));
  await notify();
  expect(await stored()).toBeUndefined();
  expect(f.email).not.toHaveBeenCalled();
});

it("confirms a month-end cancellation by email once", async () => {
  await notify();
  const canceledAt = unix(new Date());
  f.remote.mockImplementation(async () => remote({ cancel_at_period_end: true, canceled_at: canceledAt }));
  await notify();
  await notify();
  expect(f.email).toHaveBeenCalledTimes(2);
  expect(f.email.mock.calls[1][0].subject).toMatch(/plan ends on/);
});

it("refunds everything within 14 days and ends Pro", async () => {
  await notify();
  paid();
  await expect(withdrawPro(form({}))).rejects.toThrow("/plans/cancel?done=refund");
  expect(f.refund).toHaveBeenCalledWith({ payment_intent: "pi_1", reason: "requested_by_customer" }, { idempotencyKey: "setwise:refund:inpay_1" });
  expect(await stored()).toMatchObject({ refund: "paid", refundedPence: 799 });
  const [sub] = await db.select().from(subscription).where(eq(subscription.referenceId, f.teacher));
  expect(sub.status).toBe("canceled");
  expect(f.email.mock.calls.at(-1)![0].text).toContain("returning everything you paid");
  await expect(withdrawPro(form({}))).rejects.toThrow(/\/plans\/cancel$/);
  expect(f.refund).toHaveBeenCalledOnce();
});

it("records the cancellation when Stripe is down and finishes the refund later", async () => {
  await notify();
  paid();
  f.cancel.mockRejectedValueOnce(new Error("offline"));
  await expect(withdrawPro(form({}))).rejects.toThrow("done=refund");
  expect((await stored()).refund).toBe("due");
  expect(f.email).toHaveBeenCalledTimes(2);
  expect((await daily()).status).toBe(200);
  expect((await stored()).refund).toBe("paid");
});

it("reports a refund that can't be completed", async () => {
  await notify();
  paid();
  f.payments.mockResolvedValue({ data: [] });
  await withdrawPro(form({})).catch(() => {});
  expect((await stored()).refund).toBe("due");
  expect((await daily()).status).toBe(500);
});

it("ends the refund right at midnight in London after the fourteenth day", () => {
  const row = { plan: "pro", withdrawnAt: null, startedAt: new Date("2027-06-01T22:30:00Z") };
  expect(contracts.canWithdraw(row, new Date("2027-06-15T22:59:59Z"))).toBe(true);
  expect(contracts.canWithdraw(row, new Date("2027-06-15T23:00:00Z"))).toBe(false);
  expect(contracts.canWithdraw({ ...row, plan: "school" }, new Date("2027-06-02T00:00:00Z"))).toBe(false);
});

it("reminds before the last payment in each six months and the first after a pause", () => {
  const row = { startedAt: new Date("2027-01-10T12:00:00Z"), remindedFor: null as Date | null, pausedUntil: null as Date | null };
  const due = (r: typeof row, pay: string, paused: Date | null = null) => contracts.reminderDue(r, new Date(pay), paused, new Date(new Date(pay).getTime() - 5 * DAY));
  expect(due(row, "2027-06-10T12:00:00Z")).toBe(false);
  expect(due(row, "2027-07-10T12:00:00Z")).toBe(true);
  const after = { ...row, remindedFor: new Date("2027-07-10T12:00:00Z") };
  expect(due(after, "2027-07-10T12:00:00Z")).toBe(false);
  expect(due(after, "2027-12-10T12:00:00Z")).toBe(false);
  expect(due(after, "2028-01-10T12:00:00Z")).toBe(true);
  const resume = new Date("2027-09-01T00:00:00Z");
  expect(due(after, "2027-08-10T12:00:00Z", resume)).toBe(false);
  expect(due({ ...after, pausedUntil: resume }, "2027-09-10T12:00:00Z")).toBe(true);
  expect(contracts.reminderDue(row, new Date("2027-07-10T12:00:00Z"), null, new Date("2027-06-20T12:00:00Z"))).toBe(false);
});

it("sends a due reminder once with the amount and how to cancel", async () => {
  const next = new Date(Date.now() + 5 * DAY);
  const sub = remote({ created: unix(contracts.addMonths(next, -6)) });
  sub.items.data[0].current_period_end = unix(next);
  f.remote.mockImplementation(async () => sub);
  await notify();
  expect(await contracts.sendReminders()).toBe(1);
  expect(await contracts.sendReminders()).toBe(0);
  const { subject, text } = f.email.mock.calls.at(-1)![0];
  expect(subject).toMatch(/£7\.99/);
  expect(text).toContain("/plans/cancel");
});

it("deletes expired records and a department 30 days after its plan ends, and keeps live ones", async () => {
  const dept = async (ended: Date, status: string) => {
    const id = crypto.randomUUID();
    await db.insert(organization).values({ id, slug: id, name: "Department", createdAt: ago(100) });
    await db.insert(subscription).values({ referenceId: id, referenceType: "organization", plan: "school", status, stripeSubscriptionId: "s_" + id });
    await db.insert(contract).values({ id: "s_" + id, referenceType: "organization", referenceId: id, buyerId: f.teacher, email: "a@example.invalid", plan: "school", termsVersion: LEGAL_VERSION, agreedAt: ago(90), startedAt: ago(90), pricePence: 500, endsAt: ended });
    return id;
  };
  const [old, recent, renewed] = [await dept(ago(31), "canceled"), await dept(ago(29), "canceled"), await dept(ago(31), "active")];
  await db.insert(session).values([[ago(1), "old"], [new Date(Date.now() + DAY), "live"]].map(([expiresAt, name]) => ({ id: name + f.teacher, token: name + f.teacher, userId: f.teacher, expiresAt: expiresAt as Date, createdAt: ago(2), updatedAt: ago(2) })));
  await db.insert(invitation).values({ id: crypto.randomUUID(), organizationId: recent, email: "x@example.invalid", inviterId: f.teacher, expiresAt: ago(31) });
  const stale = { referenceType: "user", referenceId: "gone", buyerId: "gone", email: "b@example.invalid", plan: "pro", termsVersion: "x", agreedAt: ago(3000), startedAt: ago(3000), pricePence: 799, endsAt: ago(2300) };
  await db.insert(contract).values([{ ...stale, id: "expired" }, { ...stale, id: "owed", refund: "due" }]);
  expect(await removeExpired()).toEqual({ departments: 1 });
  const left = (await db.select({ id: organization.id }).from(organization)).map((o) => o.id);
  expect(left).not.toContain(old);
  expect(left).toEqual(expect.arrayContaining([recent, renewed]));
  expect((await db.select().from(session)).map((s) => s.id)).toEqual(["live" + f.teacher]);
  expect(await db.select().from(invitation)).toHaveLength(0);
  const ids = (await db.select({ id: contract.id }).from(contract)).map((c) => c.id);
  expect(ids).toContain("owed");
  expect(ids).not.toContain("expired");
});

it("needs a tick at onboarding and doesn't let the daily job run without its secret", async () => {
  const result = await completeOnboarding(undefined, form({}));
  expect(result).toHaveProperty("error");
  expect(await db.select().from(agreement).where(eq(agreement.userId, f.teacher))).toHaveLength(0);
  expect((await GET(new Request("https://example.invalid"))).status).toBe(401);
});

it("fills every document from the settings and links only to pages that exist", async () => {
  const { existsSync } = await import("node:fs");
  const documents = [termsText(), privacyText(), schoolTermsText(), dataAgreementText()];
  expect(privacyText()).toMatch(/pause automatically/);
  expect(privacyText()).toMatch(/saved questions and their tags/);
  expect(privacyText()).toMatch(/review decisions and comments/);
  expect(dataAgreementText()).toMatch(/review decisions and comments/);
  for (const text of documents) {
    expect(text).toContain("Example Trader");
    expect(text).not.toMatch(/\[(legal name|address|email address|phone number|[^\]]*solicitor)[^\]]*\](?!\()|undefined|null|TODO/i);
  }
  for (const text of [...documents, cancellingText(), safetyText()]) {
    expect(blocks(text).filter((b) => b.kind === "h2").length).toBeGreaterThan(4);
    for (const [, path] of text.matchAll(/\]\((\/[^)#?]*)/g)) {
      expect(existsSync(`src/app/(marketing)${path}/page.tsx`) || existsSync(`src/app/(app)${path}/page.tsx`), path).toBe(true);
    }
  }
});
