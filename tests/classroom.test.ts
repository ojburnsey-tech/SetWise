import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";

const f = vi.hoisted(() => {
  process.env.PGLITE_DIR = "memory://";
  delete process.env.DATABASE_URL;
  process.env.ANTHROPIC_API_KEY = "dummy";
  return { id: "" };
});
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/auth", () => ({ auth: { api: { getAccessToken: async () => ({ accessToken: "token" }) } } }));
vi.mock("@/lib/session", () => ({ requireTeacher: async () => ({ user: { id: f.id } }) }));
vi.mock("@/lib/export/pdf", () => ({ renderPdf: async (o: { what: string; content: { title: string; questions: { parts: { text: string }[] }[] } }) => new TextEncoder().encode(`${o.what}|${o.content.title}|${o.content.questions[0].parts[0].text}`) }));

const { db, dbReady } = await import("@/lib/db");
const { account, user } = await import("@/lib/db/auth-schema");
const { classroomPost, paper, subscription } = await import("@/lib/db/app-schema");
const { postToClassroom } = await import("@/app/actions/classroom");
const { CLASSROOM_SCOPES } = await import("@/lib/google");
const { SAMPLE_PAPER } = await import("@/lib/sample-paper");

type Item = { id: string; alternateLink: string; state: string; title: string; scheduledTime?: string; dueDate?: object; materials: { driveFile: { driveFile: { id: string } } }[] };
const google = { files: new Map<string, string>(), items: { courseWork: [] as Item[], courseWorkMaterials: [] as Item[] }, fail: null as null | ((method: string, url: string) => "before" | "after" | number | null), calls: [] as string[] };
let made = 0;
let id = "";

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

async function pretend(input: string | URL | Request, init: RequestInit = {}) {
  const url = new URL(String(input));
  const method = init.method ?? "GET";
  google.calls.push(`${method} ${url.pathname}`);
  const failure = google.fail?.(method, url.pathname) ?? null;
  if (failure === "before") throw new TypeError("fetch failed");
  if (typeof failure === "number") return reply({}, failure);
  const answer = respond(method, url, init);
  if (failure === "after") throw new DOMException("timed out", "TimeoutError");
  return answer;
}

function respond(method: string, url: URL, init: RequestInit) {
  if (url.pathname.startsWith("/upload/drive")) {
    const old = url.pathname.split("/files/")[1];
    if (old && !google.files.has(old)) return reply({}, 404);
    const file = old ?? `file${++made}`;
    google.files.set(file, new TextDecoder().decode(init.body as Uint8Array));
    return reply({ id: file });
  }
  const [, kind, item] = url.pathname.match(/courses\/\d+\/(courseWork(?:Materials)?)(?:\/(\w+))?$/)! as unknown as [string, "courseWork" | "courseWorkMaterials", string?];
  const list = google.items[kind];
  if (method === "GET" && !item) return reply({ [kind === "courseWork" ? "courseWork" : "courseWorkMaterial"]: list });
  const found = list.find((x) => x.id === item);
  if (item && !found) return reply({}, 404);
  if (method === "GET") return reply(found);
  if (method === "DELETE") {
    list.splice(list.indexOf(found!), 1);
    return reply({});
  }
  const body = JSON.parse(String(init.body));
  if (method === "PATCH") {
    const mask = url.searchParams.get("updateMask")!.split(",");
    expect(mask).not.toContain("materials");
    for (const key of mask) Object.assign(found!, { [key]: body[key] });
    return reply(found);
  }
  const fresh = { id: `item${++made}`, alternateLink: `https://classroom.example/${made}`, ...body };
  list.push(fresh);
  return reply(fresh);
}

function form(values: Record<string, string> = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({ kind: "assignment", title: "Test", courseId: "12345", description: "", ...values })) data.set(key, value);
  return data;
}

const send = (values?: Record<string, string>) => postToClassroom(id, undefined, form(values));
const textOf = (item: Item) => google.files.get(item.materials[0].driveFile.driveFile.id)!;
const stored = () => db.select().from(classroomPost).where(eq(classroomPost.paperId, id));

async function edit(text: string) {
  const content = structuredClone(SAMPLE_PAPER);
  content.questions[0].parts[0].text = text;
  await db.update(paper).set({ content }).where(eq(paper.id, id));
}

beforeAll(dbReady, 20000);
beforeEach(async () => {
  google.files.clear();
  google.items = { courseWork: [], courseWorkMaterials: [] };
  google.fail = null;
  google.calls = [];
  vi.stubGlobal("fetch", pretend);
  f.id = crypto.randomUUID();
  await db.insert(user).values({ id: f.id, name: "Teacher", email: `${f.id}@example.invalid` });
  await db.insert(account).values({ id: f.id, accountId: f.id, providerId: "google", userId: f.id, scope: CLASSROOM_SCOPES.join(" "), updatedAt: new Date() });
  await db.insert(subscription).values({ referenceId: f.id, referenceType: "user", plan: "pro", status: "active" });
  const [row] = await db.insert(paper).values({
    userId: f.id, title: "Practice", kind: "class-test", status: "ready", content: SAMPLE_PAPER,
    request: { board: "CCEA", subject: "ccea-business", level: "AS", unit: "AS 1", topics: ["Motivation"], kind: "class-test", minutes: 20, marks: 20, includeModelAnswers: true },
  }).returning();
  id = row.id;
});

it("saves a draft, then posts that same draft with the latest pages", async () => {
  await edit("The first wording");
  expect(await send({ draft: "on" })).toMatchObject({ state: "draft", again: false });
  expect(google.items.courseWork).toHaveLength(1);
  expect(google.items.courseWork[0].state).toBe("DRAFT");
  await edit("The corrected wording");
  expect(await send({ dueDate: "2030-01-10" })).toMatchObject({ state: "posted", again: true });
  expect(google.items.courseWork).toHaveLength(1);
  expect(google.items.courseWork[0]).toMatchObject({ state: "PUBLISHED", dueDate: { year: 2030, month: 1, day: 10 } });
  expect(textOf(google.items.courseWork[0])).toContain("The corrected wording");
});

it("lets a teacher try again straight after a failed upload", async () => {
  google.fail = (method, url) => (method === "POST" && url.startsWith("/upload") ? "before" : null);
  expect((await send())?.error).toContain("Nothing was posted");
  expect(await stored()).toEqual([]);
  google.fail = null;
  expect(await send()).toMatchObject({ state: "posted" });
  expect(google.items.courseWork).toHaveLength(1);
});

it("finds a post that went through although Google's answer was lost", async () => {
  google.fail = (method, url) => (method === "POST" && url.endsWith("/courseWork") ? "after" : null);
  expect((await send())?.error).toContain("nothing is posted twice");
  expect((await stored())[0].state).toBe("unsure");
  google.fail = null;
  expect(await send()).toMatchObject({ state: "posted", again: true });
  expect(google.items.courseWork).toHaveLength(1);
});

it("posts once more when Google never received the first one", async () => {
  google.fail = (method, url) => (method === "POST" && url.endsWith("/courseWork") ? 503 : null);
  expect((await send())?.error).toContain("didn't confirm");
  google.fail = null;
  expect(await send()).toMatchObject({ state: "posted", again: false });
  expect(google.items.courseWork).toHaveLength(1);
});

it("sends one post for two presses at once", async () => {
  const answers = await Promise.all([send(), send()]);
  expect(answers.filter((a) => a?.state === "posted")).toHaveLength(1);
  expect(answers.find((a) => a?.error)?.error).toContain("still being sent");
  expect(google.items.courseWork).toHaveLength(1);
});

it("schedules the mark scheme, tries again only for the part that failed, and moves it with the due date", async () => {
  const due = { dueDate: "2030-01-10", markSchemeAfterDue: "on" };
  google.fail = (method, url) => (method === "POST" && url.endsWith("/courseWorkMaterials") ? 503 : null);
  expect(await send(due)).toMatchObject({ state: "posted", schemeFailed: true });
  google.fail = null;
  expect(await send(due)).toMatchObject({ state: "posted", schemeFailed: false });
  await edit("Another wording");
  expect(await send({ ...due, dueDate: "2030-02-10" })).toMatchObject({ schemeFailed: false });
  expect(google.items.courseWork).toHaveLength(1);
  expect(google.items.courseWorkMaterials).toHaveLength(1);
  expect(google.items.courseWorkMaterials[0]).toMatchObject({ state: "DRAFT", scheduledTime: "2030-02-10T09:00:00.000Z" });
  expect(textOf(google.items.courseWorkMaterials[0])).toContain("markscheme|Test|Another wording");
});

it("starts again when the post was deleted in Classroom, and adds a separate copy only when asked", async () => {
  await send();
  google.items.courseWork = [];
  expect(await send()).toMatchObject({ state: "posted", again: false });
  expect(google.items.courseWork).toHaveLength(1);
  expect(await send({ separate: "on" })).toMatchObject({ state: "posted", again: false });
  expect(google.items.courseWork).toHaveLength(2);
});

it("explains when the file has gone from Drive, and replaces a draft that lost it", async () => {
  await send();
  google.files.clear();
  expect((await send())?.error).toContain("no longer in your Google Drive");
  expect(google.items.courseWork).toHaveLength(1);
  await send({ kind: "material", draft: "on" });
  google.files.clear();
  expect(await send({ kind: "material" })).toMatchObject({ state: "posted" });
  expect(google.items.courseWorkMaterials).toHaveLength(1);
  expect(textOf(google.items.courseWorkMaterials[0])).toContain("paper|Test");
});

it("keeps the post it had when Google refuses a change", async () => {
  await send();
  const [before] = await stored();
  google.fail = (method) => (method === "PATCH" ? 403 : null);
  expect((await send())?.error).toContain("Google Classroom refused");
  expect((await stored())[0]).toMatchObject({ state: "posted", itemId: before.itemId, link: before.link });
});
