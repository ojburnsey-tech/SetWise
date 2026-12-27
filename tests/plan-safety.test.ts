import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const f = vi.hoisted(() => {
  process.env.STRIPE_WEBHOOK_SECRET = "local-only";
  process.env.STRIPE_PRICE_PRO = "price_pro";
  process.env.STRIPE_PRICE_SCHOOL_SEAT = "price_school";
  Object.assign(process.env, {
    LEGAL_NAME: "Example Trader", LEGAL_ADDRESS: "1 Example Street, Belfast", LEGAL_PHONE: "028 9000 0000", LEGAL_ICO_NUMBER: "ZA000000",
    LEGAL_DATABASE_HOST: "Example Host", LEGAL_DATABASE_REGION: "United Kingdom", NEXT_PUBLIC_SUPPORT_EMAIL: "help@example.invalid",
  });
  return { teacher: "", create: vi.fn(), retrieve: vi.fn(), list: vi.fn(), update: vi.fn() };
});
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({ redirect: (url: string) => { throw new Error(url); } }));
vi.mock("@/lib/session", () => ({
  requireTeacher: async () => ({ user: { id: f.teacher, email: "teacher@example.invalid" }, dept: null }),
  isDepartmentAdmin: async () => true,
}));
vi.mock("@/lib/email/send", () => ({ sendEmail: vi.fn() }));
vi.mock("@/lib/stripe", () => ({
  stripeConfigured: () => true,
  stripe: () => ({ checkout: { sessions: { create: f.create, retrieve: f.retrieve, list: f.list } }, subscriptions: { update: f.update } }),
}));

const { db, dbReady } = await import("@/lib/db");
const { user, organization } = await import("@/lib/db/auth-schema");
const { contract, creditEvent, operation, subscription } = await import("@/lib/db/app-schema");
const { startCheckout, pauseForSummer, resumePro } = await import("@/app/actions/billing");
const { prepareClosure } = await import("@/lib/account-closure");
const { ATTEMPT_MS } = await import("@/lib/checkout-recovery");
const { getPlan, getUsage } = await import("@/lib/credits");
const { firstPayment, pausedNow, pauseOf, summerPause } = await import("@/lib/pause");
const { removeExpired } = await import("@/lib/retention");

const DAY = 86400000;
const ago = (days: number) => new Date(Date.now() - days * DAY);
const unix = (date: Date) => Math.floor(date.getTime() / 1000);

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

beforeAll(dbReady, 30000);
beforeEach(async () => {
  vi.resetAllMocks();
  f.teacher = crypto.randomUUID();
  await db.insert(user).values({ id: f.teacher, name: "Teacher", email: f.teacher + "@example.invalid" });
});

describe("removing old departments", () => {
  async function dept(contracts: { ended: Date | null; id?: string }[], sub: { status: string; stripe?: string } | null) {
    const id = crypto.randomUUID();
    await db.insert(organization).values({ id, slug: id, name: "Department", createdAt: ago(400) });
    for (const c of contracts) {
      await db.insert(contract).values({ id: c.id ? c.id + id : crypto.randomUUID(), referenceType: "organization", referenceId: id, buyerId: f.teacher, email: "a@example.invalid", plan: "school", termsVersion: "x", agreedAt: ago(300), startedAt: ago(300), pricePence: 500, endsAt: c.ended });
    }
    if (sub) await db.insert(subscription).values({ referenceId: id, referenceType: "organization", plan: "school", status: sub.status, stripeSubscriptionId: sub.stripe ? sub.stripe + id : null });
    return id;
  }
  const kept = async (id: string) => (await db.select().from(organization).where(eq(organization.id, id))).length === 1;

  it("counts from the latest plan a school had, not the first", async () => {
    const renewedThenEnded = await dept([{ ended: ago(200), id: "one" }, { ended: ago(5), id: "two" }], { status: "canceled", stripe: "two" });
    const renewedNoEnd = await dept([{ ended: ago(200) }, { ended: null, id: "two" }], { status: "canceled", stripe: "two" });
    const live = await dept([{ ended: ago(200), id: "one" }], { status: "active", stripe: "two" });
    const unmatched = await dept([{ ended: ago(200), id: "one" }], { status: "canceled", stripe: "two" });
    const finished = await dept([{ ended: ago(200), id: "one" }, { ended: ago(31), id: "two" }], { status: "canceled", stripe: "two" });
    expect(await removeExpired()).toEqual({ departments: 1 });
    expect(await Promise.all([renewedThenEnded, renewedNoEnd, live, unmatched, finished].map(kept))).toEqual([true, true, true, true, false]);
    await removeExpired(new Date(Date.now() + 26 * DAY));
    expect(await kept(renewedThenEnded)).toBe(false);
  });

  it("waits while a renewal payment may still go through", async () => {
    const paying = await dept([{ ended: ago(40), id: "one" }], { status: "canceled", stripe: "one" });
    await db.insert(operation).values({ key: "checkout:organization:" + paying, state: "checkout", externalId: "cs_1", units: 5 });
    f.retrieve.mockResolvedValueOnce({ id: "cs_1", status: "open" }).mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ id: "cs_1", status: "complete", subscription: "new" });
    for (let i = 0; i < 3; i++) await removeExpired();
    expect(await kept(paying)).toBe(true);
    f.retrieve.mockResolvedValue({ id: "cs_1", status: "complete", subscription: "one" + paying });
    await removeExpired();
    expect(await kept(paying)).toBe(false);
  });
});

describe("a checkout that was interrupted", () => {
  const begun = (age: number, units = 1) => db.insert(operation).values({ key: "checkout:user:" + f.teacher, state: "creating", externalId: crypto.randomUUID(), units, expiresAt: new Date(Date.now() - age + ATTEMPT_MS) });
  const session = (over: object) => ({ id: "cs_old", client_reference_id: "user:" + f.teacher, status: "expired", url: null, ...over });
  const buy = () => startCheckout(form({ plan: "pro", agree: "on" }));

  it("starts again once Stripe confirms that nothing was charged", async () => {
    await begun(3 * DAY);
    f.list.mockResolvedValueOnce({ data: [{ id: "cs_other", client_reference_id: "user:someone" }], has_more: true }).mockResolvedValueOnce({ data: [session({})], has_more: false });
    f.create.mockResolvedValue({ id: "cs_new", url: "https://pay.example.invalid" });
    await expect(buy()).rejects.toThrow("https://pay.example.invalid");
    expect(f.list.mock.calls[1][0].starting_after).toBe("cs_other");
  });

  it("starts again when Stripe never received it", async () => {
    await begun(3 * DAY);
    f.list.mockResolvedValue({ data: [], has_more: false });
    f.create.mockResolvedValue({ id: "cs_new", url: "https://pay.example.invalid" });
    await expect(buy()).rejects.toThrow("https://pay.example.invalid");
  });

  it("never opens a second payment while the first may have gone through", async () => {
    await begun(3 * DAY);
    f.list.mockResolvedValueOnce({ data: [session({ status: "complete", subscription: "sub_x" })], has_more: false });
    f.retrieve.mockResolvedValue(session({ status: "complete", subscription: "sub_x" }));
    await expect(buy()).rejects.toThrow("/plans?existing=1");
    await expect(buy()).rejects.toThrow("/plans?existing=1");
    expect(f.create).not.toHaveBeenCalled();
  });

  it("changes nothing when Stripe can't be reached", async () => {
    await begun(3 * DAY);
    f.list.mockRejectedValue(new Error("offline"));
    await expect(buy()).rejects.toThrow("/plans?unavailable=1");
    const [receipt] = await db.select().from(operation).where(eq(operation.key, "checkout:user:" + f.teacher));
    expect(receipt.state).toBe("creating");
    await expect(prepareClosure(f.teacher)).rejects.toThrow(/may still go through/);
  });

  it("asks for a short wait when a different order was only just started", async () => {
    await begun(60000, 3);
    await expect(buy()).rejects.toThrow("/plans?checking=1");
    f.list.mockResolvedValue({ data: [], has_more: false });
    await expect(prepareClosure(f.teacher)).rejects.toThrow(/Wait 10 minutes/);
  });

  it("lets the teacher delete their account once nothing can be charged", async () => {
    await begun(3 * DAY);
    f.list.mockResolvedValue({ data: [session({})], has_more: false });
    await expect(prepareClosure(f.teacher)).resolves.toBeUndefined();
  });
});

describe("pausing for the summer", () => {
  const sub = { status: "active", cancelAtPeriodEnd: false, periodEnd: new Date("2027-06-10T09:00:00Z"), pausedUntil: null, pausedFrom: null };
  const on = (date: string) => new Date(date + "T12:00:00Z");

  it("is offered only from May to August, with exact dates", () => {
    expect(summerPause(sub, on("2027-05-20"))).toEqual({ from: sub.periodEnd, until: new Date("2027-09-01T00:00:00Z"), next: new Date("2027-09-10T09:00:00Z") });
    for (const day of ["2027-01-10", "2027-04-30", "2027-09-01", "2027-12-27"]) expect(summerPause({ ...sub, periodEnd: new Date(on(day).getTime() + 9 * DAY) }, on(day))).toBeNull();
    expect(summerPause({ ...sub, periodEnd: on("2027-09-12") }, on("2027-08-20"))).toBeNull();
    expect(summerPause({ ...sub, cancelAtPeriodEnd: true }, on("2027-05-20"))).toBeNull();
    expect(summerPause({ ...sub, status: "past_due" }, on("2027-05-20"))).toBeNull();
    expect(summerPause({ ...sub, pausedUntil: on("2027-09-01") }, on("2027-05-20"))).toBeNull();
    expect(firstPayment(on("2027-05-31"), on("2027-09-01"))).toEqual(on("2027-09-30"));
  });

  it("keeps Pro for the time already paid for", async () => {
    expect(pausedNow({ pausedFrom: new Date(Date.now() + DAY), pausedUntil: new Date(Date.now() + 9 * DAY) })).toBe(false);
    expect(pausedNow({ pausedFrom: ago(1), pausedUntil: new Date(Date.now() + 9 * DAY) })).toBe(true);
    expect(pausedNow({ pausedFrom: ago(9), pausedUntil: ago(1) })).toBe(false);
    expect(pausedNow({ pausedUntil: new Date(Date.now() + DAY) })).toBe(true);
    await db.insert(subscription).values({ referenceId: f.teacher, referenceType: "user", plan: "pro", status: "active", stripeSubscriptionId: "sub_1", pausedFrom: new Date(Date.now() + DAY), pausedUntil: new Date(Date.now() + 60 * DAY) });
    expect((await getPlan(f.teacher)).plan).toBe("pro");
    await db.update(subscription).set({ pausedFrom: ago(1) }).where(eq(subscription.referenceId, f.teacher));
    expect((await getPlan(f.teacher)).plan).toBe("free");
    expect(pauseOf({ pause_collection: null, metadata: { pausedFrom: "5" } })).toEqual({ pausedFrom: null, pausedUntil: null });
  });

  it("refuses out of season and never charges without saying so", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: on("2027-01-10") });
    try {
      await db.insert(subscription).values({ referenceId: f.teacher, referenceType: "user", plan: "pro", status: "active", stripeSubscriptionId: "sub_1", periodEnd: on("2027-06-10") });
      await expect(pauseForSummer()).rejects.toThrow("/plans/cancel?late=1");
      expect(f.update).not.toHaveBeenCalled();
      vi.setSystemTime(on("2027-05-20"));
      const paused = { id: "sub_1", status: "active", cancel_at_period_end: false, pause_collection: { resumes_at: unix(new Date("2027-09-01T00:00:00Z")) }, metadata: { pausedFrom: String(unix(on("2027-06-10"))) }, items: { data: [{ current_period_end: unix(on("2027-06-10")) }] } };
      f.update.mockResolvedValue(paused);
      await expect(pauseForSummer()).rejects.toThrow("/plans?paused=1");
      expect((await getPlan(f.teacher)).plan).toBe("pro");
      f.update.mockResolvedValue({ ...paused, pause_collection: null, metadata: {} });
      await expect(resumePro(form({ charge: "yes" }))).rejects.toThrow("/plans?check=1");
      vi.setSystemTime(on("2027-07-01"));
      expect((await getPlan(f.teacher)).plan).toBe("free");
      await expect(resumePro(form({ charge: "no" }))).rejects.toThrow("/plans?check=1");
      expect(f.update).toHaveBeenCalledOnce();
      await expect(resumePro(form({ charge: "yes" }))).rejects.toThrow("/plans?resumed=1");
      expect(f.update.mock.calls[1][1]).toMatchObject({ pause_collection: "", billing_cycle_anchor: { type: "now" }, payment_behavior: "error_if_incomplete" });
      expect((await getPlan(f.teacher)).plan).toBe("pro");
    } finally {
      vi.useRealTimers();
    }
  });
});

it("doesn't take school credits off a teacher's own weekly credits", async () => {
  await db.insert(creditEvent).values([{ userId: f.teacher, organizationId: "a-school", amount: 9, reason: "paper:mock" }, { userId: f.teacher, amount: 1, reason: "paper:quiz" }]);
  expect(await getUsage(f.teacher)).toMatchObject({ weekly: { used: 1 }, remaining: 2 });
});
