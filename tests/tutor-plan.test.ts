import { and, eq } from "drizzle-orm";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const f = vi.hoisted(() => {
  delete process.env.DATABASE_URL;
  process.env.PGLITE_DIR = "memory://";
  process.env.DEMO_LIMITS = "on";
  process.env.STRIPE_WEBHOOK_SECRET = "local-only";
  process.env.STRIPE_PRICE_PRO = "price_pro";
  process.env.STRIPE_PRICE_TUTOR = "price_tutor";
  process.env.STRIPE_PRICE_SCHOOL_SEAT = "price_school";
  Object.assign(process.env, {
    LEGAL_NAME: "Example Trader", LEGAL_ADDRESS: "1 Example Street, Belfast", LEGAL_PHONE: "028 9000 0000", LEGAL_ICO_NUMBER: "ZA000000",
    LEGAL_DATABASE_HOST: "Example Host", LEGAL_DATABASE_REGION: "United Kingdom", NEXT_PUBLIC_SUPPORT_EMAIL: "help@example.invalid",
  });
  return { tutor: "", email: vi.fn(), create: vi.fn(), retrieve: vi.fn(), expire: vi.fn(), remote: vi.fn(), signal: vi.fn() };
});
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/server", () => ({ connection: async () => {}, after: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: (url: string) => { throw new Error(url); } }));
vi.mock("@/lib/session", () => ({
  requireTeacher: async () => ({ user: { id: f.tutor, email: f.tutor + "@example.invalid" }, dept: null }),
  requireUser: async () => ({ user: { id: f.tutor, email: f.tutor + "@example.invalid", name: "Quinn" } }),
  isDepartmentAdmin: async () => false,
}));
vi.mock("@/lib/auth", () => ({ auth: { api: {} } }));
vi.mock("@/lib/email/send", () => ({ sendEmail: f.email }));
vi.mock("@/lib/stripe", () => ({
  stripeConfigured: () => true,
  stripe: () => ({
    checkout: { sessions: { create: f.create, retrieve: f.retrieve, expire: f.expire } },
    subscriptions: { retrieve: f.remote },
    webhooks: { constructEventAsync: f.signal },
  }),
}));

const { db, dbReady } = await import("@/lib/db");
const { user } = await import("@/lib/db/auth-schema");
const { contract, creditEvent, legalNotice, operation, profile, subscription } = await import("@/lib/db/app-schema");
const { currentMonth, getPlan, getUsage, hasPro, nextAllowance, spend } = await import("@/lib/credits");
const { canWithdraw } = await import("@/lib/contracts");
const { startCheckout } = await import("@/app/actions/billing");
const { completeOnboarding } = await import("@/app/actions/profile");
const { POST } = await import("@/app/api/stripe/webhook/route");
const { LEGAL_VERSION } = await import("@/lib/legal/identity");

const DAY = 86400000;
const unix = (ms: number) => Math.floor(ms / 1000);

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

const choose = (plan: string) => startCheckout(form({ plan, agree: "on" }));
const notify = () => POST(new Request("https://example.invalid", { method: "POST", headers: { "stripe-signature": "stub" } }));

function bought(price: string, amount: number) {
  f.signal.mockResolvedValue({ type: "customer.subscription.updated", data: { object: { id: "sub_" + f.tutor } } });
  f.remote.mockResolvedValue({
    id: "sub_" + f.tutor, status: "active", created: unix(Date.now() - DAY), customer: "cus_" + f.tutor, cancel_at_period_end: false, canceled_at: null, ended_at: null, pause_collection: null,
    metadata: { referenceId: f.tutor, referenceType: "user", terms: LEGAL_VERSION, agreedAt: new Date(Date.now() - DAY).toISOString(), buyer: f.tutor },
    items: { data: [{ price: { id: price, unit_amount: amount }, quantity: 1, current_period_end: unix(Date.now() + 29 * DAY) }] },
  });
}

const onTutor = () => db.insert(subscription).values({ referenceId: f.tutor, referenceType: "user", plan: "tutor", status: "active" });

beforeAll(dbReady, 30000);
beforeEach(async () => {
  vi.resetAllMocks();
  f.tutor = crypto.randomUUID();
  await db.insert(user).values({ id: f.tutor, name: "Quinn", email: f.tutor + "@example.invalid" });
});
afterEach(() => { vi.useRealTimers(); });

describe("paying for Tutor", () => {
  it("charges the Tutor price and says so before payment", async () => {
    f.create.mockResolvedValue({ id: "cs_t", url: "https://pay.example.invalid/tutor" });
    await expect(choose("tutor")).rejects.toThrow("https://pay.example.invalid/tutor");
    const [order] = f.create.mock.calls[0];
    expect(order.line_items).toEqual([{ price: "price_tutor", quantity: 1 }]);
    expect(order.custom_text.submit.message).toMatch(/£14\.99 today and £14\.99 every month/);
  });

  it("closes an unfinished Pro payment page instead of sending a tutor to it", async () => {
    f.create.mockResolvedValueOnce({ id: "cs_p", url: "https://pay.example.invalid/pro" }).mockResolvedValueOnce({ id: "cs_t", url: "https://pay.example.invalid/tutor" });
    await expect(choose("pro")).rejects.toThrow("/pro");
    f.retrieve.mockResolvedValue({ id: "cs_p", status: "open", url: "https://pay.example.invalid/pro" });
    await expect(choose("tutor")).rejects.toThrow("/tutor");
    expect(f.expire).toHaveBeenCalledWith("cs_p");
    expect(f.create.mock.calls[1][0].line_items[0].price).toBe("price_tutor");
  });

  it("opens no second payment when the first page can't be closed", async () => {
    f.create.mockResolvedValueOnce({ id: "cs_p", url: "https://pay.example.invalid/pro" });
    await expect(choose("pro")).rejects.toThrow("/pro");
    f.retrieve.mockResolvedValue({ id: "cs_p", status: "open", url: "https://pay.example.invalid/pro" });
    f.expire.mockRejectedValue(new Error("already paid"));
    await expect(choose("tutor")).rejects.toThrow("/plans?unavailable=1");
    expect(f.create).toHaveBeenCalledTimes(1);
    const [receipt] = await db.select().from(operation).where(eq(operation.key, "checkout:user:" + f.tutor));
    expect(receipt.externalId).toBe("cs_p");
  });

  it("stays closed until its Stripe price is set", async () => {
    vi.stubEnv("STRIPE_PRICE_TUTOR", "");
    await expect(choose("tutor")).rejects.toThrow("/plans?setup=1");
    vi.unstubAllEnvs();
    expect(f.create).not.toHaveBeenCalled();
  });

  it("turns the plan on and confirms the right price, credits and refund", async () => {
    bought("price_tutor", 1499);
    expect((await notify()).status).toBe(200);
    expect((await getPlan(f.tutor)).plan).toBe("tutor");
    const [row] = await db.select().from(contract).where(eq(contract.referenceId, f.tutor));
    expect(row).toMatchObject({ plan: "tutor", pricePence: 1499 });
    expect(canWithdraw(row)).toBe(true);
    const [notice] = await db.select().from(legalNotice).where(eq(legalNotice.contractId, row.id));
    expect(notice.subject).toBe("Your Setwise Tutor order is confirmed");
    expect(notice.text).toMatch(/£14\.99 today/);
    expect(notice.text).toMatch(/60 credits a month/);
  });

  it("still gives a Pro payment Pro, and refuses a price it doesn't know", async () => {
    bought("price_pro", 999);
    await notify();
    expect((await getPlan(f.tutor)).plan).toBe("pro");
    bought("price_other", 100);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect((await notify()).status).toBe(503);
    expect((await getPlan(f.tutor)).plan).toBe("pro");
  });
});

describe("Tutor credits", () => {
  const used = (amount: number, createdAt: Date) => db.insert(creditEvent).values({ userId: f.tutor, amount, reason: "paper:quiz", createdAt });

  it("gives 60 for the calendar month, whatever week they were used in", async () => {
    vi.useFakeTimers({ now: new Date("2027-03-24T12:00:00Z"), toFake: ["Date"] });
    await onTutor();
    await used(20, new Date("2027-03-02T09:00:00Z"));
    await used(5, new Date("2027-03-23T09:00:00Z"));
    await used(50, new Date("2027-02-27T09:00:00Z"));
    const usage = await getUsage(f.tutor);
    expect(usage).toMatchObject({ plan: "tutor", monthly: { used: 25, limit: 60 }, remaining: 35, most: 60 });
    expect(nextAllowance(usage)).toEqual(currentMonth().end);
    expect(await hasPro(f.tutor)).toBe(true);
  });

  it("stops at the limit", async () => {
    await onTutor();
    await used(58, new Date());
    const make = (amount: number) => spend({ userId: f.tutor, amount, reason: "remake" }, async () => ({ result: "made" }));
    expect((await make(3)).ok).toBe(false);
    expect((await make(2)).ok).toBe(true);
    expect((await getUsage(f.tutor)).remaining).toBe(0);
  });
});

it("saves a tutor's role at sign-up", async () => {
  const data = form({ title: "none", displayName: "Quinn", role: "tutor", agree: "on" });
  data.append("subjects", (await import("@/lib/subject-options")).subjectLevelOptions()[0].value);
  await expect(completeOnboarding(undefined, data)).rejects.toThrow("/papers/new?welcome=1");
  const [saved] = await db.select().from(profile).where(and(eq(profile.userId, f.tutor)));
  expect(saved.role).toBe("tutor");
});
