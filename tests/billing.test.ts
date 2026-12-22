import { beforeAll, describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  process.env.PGLITE_DIR = "memory://";
  delete process.env.DATABASE_URL;
});
vi.mock("server-only", () => ({}));

const { db, dbReady } = await import("@/lib/db");
const { user, organization, member, invitation } = await import("@/lib/db/auth-schema");
const { paper, subscription } = await import("@/lib/db/app-schema");
const { getUsage, refund, spend } = await import("@/lib/credits");
const { seatsFor } = await import("@/lib/seats");
const { getPaperFor } = await import("@/lib/queries");
const { isStalled, failStalled, sweepStalled } = await import("@/lib/papers/stalled");

let n = 0;
async function makeUser() {
  const id = `user-${++n}`;
  const now = new Date();
  await db.insert(user).values({ id, name: id, email: `${id}@school.org`, emailVerified: true, createdAt: now, updatedAt: now });
  return id;
}

async function makeOrg(ownerId: string, seats?: number) {
  const id = `org-${++n}`;
  await db.insert(organization).values({ id, name: "Business", slug: id, createdAt: new Date() });
  await db.insert(member).values({ id: `member-${n}`, organizationId: id, userId: ownerId, role: "owner", createdAt: new Date() });
  if (seats) await db.insert(subscription).values({ referenceType: "organization", referenceId: id, plan: "school", status: "active", seats });
  return id;
}

const request = { board: "CCEA", subject: "ccea-business", level: "AS", unit: "AS 1", topics: ["Motivation"], kind: "class-test" as const, minutes: 30, marks: 20, includeModelAnswers: false };

async function makePaper(userId: string, extra: Partial<typeof paper.$inferInsert> = {}) {
  const [row] = await db.insert(paper).values({ userId, title: "Test", kind: "class-test", request, ...extra }).returning();
  return row;
}

beforeAll(async () => {
  await dbReady();
});

describe("spending credits", () => {
  it("never lets parallel requests spend past the limit", async () => {
    const id = await makeUser();
    const results = await Promise.all(Array.from({ length: 10 }, () => spend({ userId: id, amount: 2, reason: "test" }, async () => ({ result: null }))));
    expect(results.filter((r) => r.ok)).toHaveLength(4);
    expect((await getUsage(id)).window.used).toBe(8);
  });

  it("creates the paper and charges for it together", async () => {
    const id = await makeUser();
    const res = await spend({ userId: id, amount: 2, reason: "paper:class-test" }, async (tx) => {
      const [row] = await tx.insert(paper).values({ userId: id, title: "Quiz", kind: "class-test", request }).returning({ id: paper.id });
      return { paperId: row.id, result: row.id };
    });
    expect(res.ok).toBe(true);
    expect((await getUsage(id)).weekly.used).toBe(2);
  });

  it("refuses without creating anything when credits run out", async () => {
    const id = await makeUser();
    await spend({ userId: id, amount: 8, reason: "test" }, async () => ({ result: null }));
    const create = vi.fn(async () => ({ result: null }));
    const res = await spend({ userId: id, amount: 1, reason: "test" }, create);
    expect(res.ok).toBe(false);
    expect(create).not.toHaveBeenCalled();
  });

  it("gives refunded credits back", async () => {
    const id = await makeUser();
    await spend({ userId: id, amount: 8, reason: "test" }, async () => ({ result: null }));
    await refund({ userId: id, amount: 8, reason: "refund:failed" });
    expect((await getUsage(id)).remaining).toBe(8);
  });
});

describe("School seats", () => {
  it("has no limit without a School subscription", async () => {
    const owner = await makeUser();
    expect(await seatsFor(await makeOrg(owner))).toBeNull();
  });

  it("counts members and pending invites against the seats", async () => {
    const owner = await makeUser();
    const org = await makeOrg(owner, 2);
    expect(await seatsFor(org)).toMatchObject({ seats: 2, members: 1, pending: 0, free: 1 });
    await db.insert(invitation).values({ id: `inv-${++n}`, organizationId: org, email: "new@school.org", role: "member", status: "pending", expiresAt: new Date(Date.now() + 86400000), inviterId: owner, createdAt: new Date() });
    expect(await seatsFor(org)).toMatchObject({ pending: 1, free: 0 });
  });

  it("ignores expired invites", async () => {
    const owner = await makeUser();
    const org = await makeOrg(owner, 2);
    await db.insert(invitation).values({ id: `inv-${++n}`, organizationId: org, email: "old@school.org", role: "member", status: "pending", expiresAt: new Date(Date.now() - 1000), inviterId: owner, createdAt: new Date() });
    expect(await seatsFor(org)).toMatchObject({ pending: 0, free: 1 });
  });
});

describe("who can open a paper", () => {
  it("lets the owner open it", async () => {
    const owner = await makeUser();
    const p = await makePaper(owner);
    expect((await getPaperFor(p.id, owner)).owner).toBe(true);
  });

  it("lets the department open a shared paper but not a private one", async () => {
    const owner = await makeUser();
    const colleague = await makeUser();
    const org = await makeOrg(owner);
    const shared = await makePaper(owner, { organizationId: org, sharedWithDepartment: true });
    const private_ = await makePaper(owner, { organizationId: org });
    expect((await getPaperFor(shared.id, colleague, org)).owner).toBe(false);
    await expect(getPaperFor(private_.id, colleague, org)).rejects.toThrow();
  });

  it("hides papers from other teachers", async () => {
    const owner = await makeUser();
    const stranger = await makeUser();
    const p = await makePaper(owner, { organizationId: await makeOrg(owner), sharedWithDepartment: true });
    await expect(getPaperFor(p.id, stranger, await makeOrg(stranger))).rejects.toThrow();
  });
});

describe("stalled papers", () => {
  it("spots papers stuck for more than four minutes", () => {
    const old = new Date(Date.now() - 5 * 60 * 1000);
    expect(isStalled({ status: "generating", updatedAt: old })).toBe(true);
    expect(isStalled({ status: "ready", updatedAt: old })).toBe(false);
    expect(isStalled({ status: "generating", updatedAt: new Date() })).toBe(false);
  });

  it("fails and refunds a stalled paper once", async () => {
    const id = await makeUser();
    const res = await spend({ userId: id, amount: 2, reason: "paper:class-test" }, async (tx) => {
      const [row] = await tx.insert(paper).values({ userId: id, title: "Stuck", kind: "class-test", request, status: "generating", updatedAt: new Date(Date.now() - 10 * 60 * 1000) }).returning();
      return { paperId: row.id, result: row };
    });
    if (!res.ok) throw new Error("spend failed");
    expect(await failStalled(res.result)).toBe(true);
    expect(await failStalled(res.result)).toBe(false);
    expect(await sweepStalled()).toBe(0);
    expect((await getUsage(id)).weekly.used).toBe(0);
  });
});
