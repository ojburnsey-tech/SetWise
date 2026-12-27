import { eq } from "drizzle-orm";
import { beforeAll, expect, it, vi } from "vitest";
import { partTotal } from "@/lib/papers/types";
import { SAMPLE_PAPER } from "@/lib/sample-paper";
import { draftFor, type PartDraft } from "@/lib/studio/editing";

vi.mock("server-only", () => ({}));
const { db, dbReady } = await import("@/lib/db");
const { user } = await import("@/lib/db/auth-schema");
const { paper } = await import("@/lib/db/app-schema");
const { editorVersion, revisePaper } = await import("@/lib/studio/revise");

const teacher = crypto.randomUUID();
let id: string;
let version: string;
const saved = async () => (await db.select().from(paper).where(eq(paper.id, id)))[0].content!;
const send = (edit: unknown) => revisePaper(teacher, { id, version, token: crypto.randomUUID(), edit } as Parameters<typeof revisePaper>[1]);

beforeAll(async () => {
  await dbReady();
  await db.insert(user).values({ id: teacher, name: "Teacher", email: teacher + "@example.invalid" });
  const content = structuredClone(SAMPLE_PAPER);
  content.questions = Array.from({ length: 8 }, (_, i) => ({ ...structuredClone(content.questions[0]), number: i + 1 }));
  content.totalMarks = content.questions.reduce((sum, q) => sum + partTotal(q), 0);
  const [row] = await db.insert(paper).values({
    userId: teacher, status: "ready", title: "Busy paper", kind: "class-test", content,
    request: { subject: "ccea-business", board: "CCEA", level: "AS", unit: "AS 1", topics: ["Motivation"], marks: content.totalMarks, minutes: 30, kind: "class-test", includeModelAnswers: true },
  }).returning();
  id = row.id;
  version = editorVersion(row);
}, 30000);

it("lets exactly one of twenty clashing saves through", async () => {
  const all = await Promise.allSettled(Array.from({ length: 20 }, (_, i) => send(i % 2 ? { kind: "pages", starts: [(i % 8) + 1], fit: false } : { kind: "move", number: 1, to: (i % 7) + 2 })));
  const won = all.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
  expect(won).toHaveLength(1);
  version = won[0].version;
});

it("refuses malformed edits without touching the paper", async () => {
  const before = await saved();
  const draft = draftFor(before.questions[0]);
  const part = (patch: Partial<Record<keyof PartDraft, unknown>>) => ({ kind: "edit", number: 1, draft: { ...draft, parts: draft.parts.map((p, i) => (i ? p : { ...p, ...patch })) } });
  const bad = [
    null, { kind: "nope" }, { kind: "move", number: 1.5, to: 2 }, { kind: "move", number: 1, to: 1e9 },
    { kind: "pages", starts: Array(500).fill(1), fit: false }, { kind: "pages", starts: ["1"], fit: false },
    { kind: "swap", find: "\u2061\u2062", to: "x" }, { kind: "swap", find: "a", to: "b" }, { kind: "swap", find: "x".repeat(500), to: "b" },
    part({ text: "a\0b" }), part({ text: "\u2061\u2062" }), part({ text: "x".repeat(2001) }), part({ text: "x" + "\u2061\u2062".repeat(2000) }),
    part({ space: { kind: "table", columns: [], rows: 1 } }), part({ space: { kind: "table", columns: ["a"], rows: 999 } }), part({ space: { kind: "other" } }),
    part({ marks: -1 }), part({ answerLines: 1e6 }),
  ];
  for (const edit of bad) await expect(send(edit), JSON.stringify(edit).slice(0, 80)).rejects.toThrow();
  expect(await saved()).toEqual(before);
});

it("stays consistent through a hundred edits in a row", async () => {
  const { totalMarks } = await saved();
  for (let i = 0; i < 100; i++) {
    const number = (i % 8) + 1;
    const edit = i % 3 === 0 ? { kind: "move", number, to: ((number + 3) % 8) + 1 } : { kind: "pages", starts: i % 3 === 1 ? [number] : [], fit: false };
    version = (await send(edit)).version;
  }
  const content = await saved();
  expect(content.totalMarks).toBe(totalMarks);
  expect(content.questions.map((q) => q.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
}, 60000);
