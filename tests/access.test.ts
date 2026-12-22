import { beforeAll, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import { strFromU8, unzipSync } from "fflate";
import { SAMPLE_PAPER } from "@/lib/sample-paper";

const visitor = vi.hoisted(() => {
  process.env.PGLITE_DIR = "memory://";
  delete process.env.DATABASE_URL;
  return { id: "", admin: false };
});
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession: async () => visitor.id ? {
  user: { id: visitor.id, name: "Teacher", email: visitor.id + "@example.invalid" },
} : null } } }));
const { db, dbReady } = await import("@/lib/db");
const { member, organization, user, account } = await import("@/lib/db/auth-schema");
const { paper, profile } = await import("@/lib/db/app-schema");
const { GET: download } = await import("@/app/api/papers/[id]/file/route");
const { GET: status } = await import("@/app/api/papers/[id]/status/route");
const { GET: archive } = await import("@/app/api/export/route");
const { GET: search } = await import("@/app/api/search/route");
const { getDepartment, requireAdmin } = await import("@/lib/session");
const { getPaperFor } = await import("@/lib/queries");
const { editPart, remake, report, restoreVersion } = await import("@/app/actions/papers");

const id = "held";
const ctx = { params: Promise.resolve({ id }) };
const file = (query: string) => download(new Request("https://example.invalid/file?" + query), ctx);
const key = "TEACHER KEY ONLY";
const answer = "PRIVATEMODEL";
const credentials = "FAKE_CREDENTIAL";
const reader = async (r: Response) => unzipSync(new Uint8Array(await r.arrayBuffer()));
const word = async (r: Response) => strFromU8((await reader(r))["word/document.xml"]);
beforeAll(async () => {
  await dbReady();
  const users = ["owner", "colleague", "head", "admin", "unrelated", "former"];
  await db.insert(user).values(users.map(id => ({ id, name: id, email: id + "@example.invalid" })));
  await db.insert(profile).values(users.map(userId => ({ userId, onboarded: true })));
  await db.insert(organization).values(["team", "other"].map(id => ({ id, slug: id, name: id, createdAt: new Date() })));
  await db.insert(member).values(["owner", "colleague", "head", "admin", "former"].map(id => ({
    id, userId: id, organizationId: "team", role: id === "head" ? "owner" : id === "admin" ? "admin" : "member", createdAt: new Date(),
  })));
  await db.insert(account).values({ id: "provider", accountId: "provider", userId: "owner", providerId: "google", accessToken: credentials, refreshToken: credentials, updatedAt: new Date() });
  const content = structuredClone(SAMPLE_PAPER);
  content.questions[0].markScheme[0].guidance = [key];
  content.questions[0].modelAnswer = answer;
  await db.insert(paper).values({
    id, userId: "owner", organizationId: "team", status: "ready", sharedWithDepartment: true, hideMarkSchemeUntil: new Date(Date.now() + 86400000),
    content, title: "One shared test", kind: "class-test", request: { board: "CCEA", subject: "ccea-business", unit: "AS 1", level: "AS", topics: ["Motivation"], marks: content.totalMarks, minutes: 30, includeModelAnswers: true, kind: "class-test" },
  });
}, 30000);

it("requires sign-in on personal routes", async () => {
  visitor.id = "";
  expect((await file("what=both")).status).toBe(401);
  expect((await status(new Request("https://example.invalid"), ctx)).status).toBe(401);
  expect((await archive()).status).toBe(401);
  expect((await search(new Request("https://example.invalid"))).status).toBe(401);
  await expect(editPart(id, 1, "(a)", "Change")).rejects.toThrow();
});

it.each(["colleague", "admin", "head"])("holds answers back from a department %s on every delivery path", async actor => {
  visitor.id = actor;
  const org = await getDepartment(actor);
  const view = await getPaperFor(id, actor, org?.org.id);
  expect(view.owner).toBe(false);
  for (const secret of [key, answer]) expect(JSON.stringify(view.paper)).not.toContain(secret);
  expect((await status(new Request("https://example.invalid"), ctx)).status).toBe(404);
  for (const what of ["both", "markscheme"]) {
    const doc = await word(await file("format=docx&what=" + what));
    expect(doc).toContain("One shared test");
    expect(doc).not.toContain(key);
    expect(doc).not.toContain(answer);
  }
  const pdf = await file("format=pdf&what=both");
  expect(pdf.headers.get("content-disposition")).not.toContain("mark scheme");
  expect(pdf.headers.get("cache-control")).toContain("no-store");
  const zip = await reader(await archive());
  expect(Object.keys(zip).filter(name => name.startsWith("papers/"))).toHaveLength(0);
  expect(strFromU8(zip["account.json"])).not.toContain(key);
  expect(await (await search(new Request("https://example.invalid?q=shared"))).text()).not.toContain("/papers/held");
  await expect(remake(id, 1, "same")).rejects.toThrow();
  await expect(report(id, 1, ["Wrong fact"], "", true)).rejects.toThrow();
  await expect(restoreVersion(id, "prior")).rejects.toThrow();
  await expect(requireAdmin()).rejects.toThrow();
}, 30000);

it("denies access after changing department and to unrelated users", async () => {
  visitor.id = "former";
  expect((await file("format=docx")).status).toBe(200);
  await db.update(member).set({ organizationId: "other" }).where(eq(member.id, "former"));
  await expect(file("format=docx")).rejects.toThrow();
  visitor.id = "unrelated";
  await expect(file("format=docx")).rejects.toThrow();
});

it("includes answers for the owner and excludes provider secrets from their archive", async () => {
  visitor.id = "owner";
  const doc = await word(await file("format=docx&what=both"));
  expect(doc).toContain(key);
  expect(doc).toContain(answer);
  const zip = await reader(await archive());
  const json = strFromU8(zip["account.json"]);
  expect(json).not.toContain(credentials);
  expect(json).toContain(key);
  expect(Object.keys(zip).filter(name => name.startsWith("papers/"))).toHaveLength(2);
}, 30000);

it("releases answers at the end of a hold and removes access on unsharing", async () => {
  visitor.id = "colleague";
  await db.update(paper).set({ hideMarkSchemeUntil: new Date(0) }).where(eq(paper.id, id));
  expect(await word(await file("format=docx&what=both"))).toContain(key);
  await db.update(paper).set({ sharedWithDepartment: false }).where(eq(paper.id, id));
  await expect(file("what=both")).rejects.toThrow();
});
