import "server-only";
import { and, desc, eq, ne, notLike, sql } from "drizzle-orm";
import * as z from "zod/v4";
import type { DB } from "@/lib/db";
import { definition } from "@/lib/curriculum/catalogue";
import { bankQuestion, paper, paperReview, paperVersion } from "@/lib/db/app-schema";
import { figuresOf, keepFigures, type Figures } from "@/lib/figures/types";
import { figureFaults } from "@/lib/figures/issues";
import { MOST_PICTURES } from "@/lib/figures/limits";
import { figuresSchema, tablesSchema } from "@/lib/figures/schema";
import { caseStudyFor, paperTotal, questionKey, type DataTable, type PaperContent, type Question } from "@/lib/papers/types";
import { LONGEST, SHORTEST, countUses, swapWords } from "@/lib/papers/swap";
import { plainWords, roomWithStyle, tidyWords } from "@/lib/papers/wording";
import { requestForContent } from "./change";
import { blankPart, draftFor, type QuestionDraft } from "./editing";
import { checkPictures, countPictures, TOO_MANY } from "./pictures";
import { attachSource, checkQuestion, checkUnit, digest, fromBank, recordId, StudioError, writeOnce } from "./papers";

const text = (max: number) => z.string().max(max).refine(s => !s.includes("\0"));
const styled = (max: number) => text(roomWithStyle(max)).refine(s => plainWords(s).length <= max);
const required = (max: number) => text(max).refine(s => plainWords(s).trim().length > 0);
const part = z.object({
  label: text(30),
  text: styled(2000).refine(s => plainWords(s).trim().length > 0),
  marks: z.number().int().min(1).max(160),
  answerLines: z.number().int().min(0).max(60),
  guidance: z.array(text(4000)).max(60),
  levels: z.array(z.object({ level: required(40), marks: required(40), descriptor: required(4000) })).max(20),
  space: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("box") }),
    z.object({ kind: z.literal("squares") }),
    z.object({ kind: z.literal("axes"), x: text(40), y: text(40), cross: z.boolean() }),
    z.object({ kind: z.literal("table"), columns: z.array(text(60)).min(1).max(6), rows: z.number().int().min(1).max(15) }),
  ]).optional(),
});
const draft = z.object({
  parts: z.array(part).min(1).max(40), modelAnswer: text(16000),
  stem: styled(6000).optional(), tables: tablesSchema.optional(), figures: figuresSchema.optional(),
});
const source = z.object({ title: required(160), body: z.array(styled(8000)).max(40), tables: tablesSchema.optional(), figures: figuresSchema.optional() });
const number = z.number().int().positive();
const edit = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("edit"), number, draft }),
  z.object({ kind: z.literal("move"), number, to: number }),
  z.object({ kind: z.literal("remove"), number }),
  z.object({ kind: z.literal("bank"), saved: recordId, at: number.optional() }),
  z.object({ kind: z.literal("add"), topic: required(250), source: z.number().int().min(-1), draft, at: number.optional() }),
  z.object({ kind: z.literal("front"), title: required(120), instructions: z.array(text(400)).max(12) }),
  z.object({ kind: z.literal("source"), index: z.number().int().min(0), source, questions: z.array(z.object({ number, draft })).max(60) }),
  z.object({ kind: z.literal("pages"), starts: z.array(number).max(200), fit: z.boolean() }),
  z.object({ kind: z.literal("swap"), find: required(LONGEST).refine(s => s.trim().length >= SHORTEST), to: required(LONGEST) }),
  z.object({ kind: z.literal("trust"), number }),
  z.object({ kind: z.literal("restore"), previous: recordId, step: z.boolean().optional() }),
]);
const submission = z.object({
  id: recordId, version: z.string().regex(/^[a-f0-9]{64}$/), token: z.uuid(), edit, join: z.boolean().optional(),
});
export type PaperEdit = z.infer<typeof edit>;
const STEPPED = "Undid or redid a change";
const JOIN_WITHIN = 2 * 60_000;
type Saved = Pick<typeof paper.$inferSelect, "content" | "updatedAt">;

export function editorVersion(row: Saved) {
  return digest([row.updatedAt, row.content]);
}

function checkFigures(figures: Partial<Figures> | undefined) {
  if (!figures) return;
  const fault = figuresOf({ figures }).flatMap((figure) => figureFaults(figure).stop)[0];
  if (fault) throw new StudioError("One of the graphs or diagrams can’t be printed yet. " + fault);
}

function withItems<T extends { tables?: DataTable[]; figures?: Partial<Figures> }>(item: T, tables: DataTable[] | undefined, figures: Partial<Figures> | undefined): T {
  checkFigures(figures);
  const next = { ...item };
  if (tables?.length) next.tables = tables;
  else if (tables) delete next.tables;
  if (figures) {
    delete next.figures;
    Object.assign(next, keepFigures({ figures }));
  }
  return next;
}

function applySource(content: PaperContent, edit: Extract<PaperEdit, { kind: "source" }>) {
  const old = content.caseStudies[edit.index];
  if (!old) throw new StudioError("Choose a source on this paper.");
  const title = edit.source.title.trim();
  if (content.caseStudies.some((cs, i) => i !== edit.index && cs.title.trim().toLowerCase() === title.toLowerCase())) throw new StudioError("Give each source its own title.");
  for (const q of content.questions) q.caseStudyIndex ??= caseStudyFor(content, q);
  const next = withItems({ ...old, title, body: edit.source.body.filter(p => plainWords(p).trim()).map(tidyWords) }, edit.source.tables, edit.source.figures);
  if (edit.source.tables) delete next.data;
  const unchanged = JSON.stringify(next) === JSON.stringify(old);
  if (unchanged && !edit.questions.length) throw new StudioError("Make a change before saving.", "same");
  content.caseStudies[edit.index] = next;
  for (const { number, draft } of edit.questions) {
    const index = content.questions.findIndex(q => q.number === number);
    if (index < 0) throw new StudioError("Choose a question on this paper.");
    content.questions[index] = applyDraft(content.questions[index], draft);
  }
  for (const q of content.questions) {
    if (q.caseStudyIndex !== edit.index || unchanged) continue;
    q.markScheme = q.markScheme.map(point => {
      const rest = { ...point };
      delete rest.calculation;
      return rest;
    });
  }
}

function applyDraft(question: Question, data: QuestionDraft): Question {
  if (question.parts.length !== data.parts.length || question.parts.some((p,i) => p.label !== data.parts[i].label)) {
    throw new StudioError("The parts have changed. Reopen the paper before editing.");
  }
  const parts = question.parts.map((p,i) => {
    const { marks, answerLines, space } = data.parts[i];
    const text = tidyWords(data.parts[i].text);
    const kept = { ...p };
    delete kept.space;
    return {
      ...kept, ...(space ? { space } : {}), text, marks, answerLines,
      ...(plainWords(text) !== plainWords(p.text) ? { originalText: p.originalText ?? p.text } : {}),
    };
  });
  const markScheme = data.parts.map(p => {
    const old = question.markScheme.find(m => m.label === p.label);
    const point = { ...old, label: p.label, marks: p.marks, guidance: p.guidance.filter(s => s.trim()) };
    if (p.levels.length) point.levels = p.levels;
    else delete point.levels;
    delete point.calculation;
    return point;
  });
  const result = withItems({ ...question, parts, markScheme, ...(question.check ? { check: { state: "teacher" as const } } : {}) }, data.tables, data.figures);
  if (data.stem && plainWords(data.stem).trim()) result.stem = tidyWords(data.stem);
  else if (data.stem !== undefined) delete result.stem;
  if (data.modelAnswer.trim()) result.modelAnswer = data.modelAnswer;
  else delete result.modelAnswer;
  if (JSON.stringify(draftFor(result)) === JSON.stringify(draftFor(question))) throw new StudioError("Make a change before saving.", "same");
  return result;
}

function writtenQuestion(content: PaperContent, subject: string, edit: Extract<PaperEdit, { kind: "add" }>): Question {
  const { draft, source, topic } = edit;
  if (draft.parts.length > 26 || source >= content.caseStudies.length) throw new StudioError("Check the parts and the source for this question.");
  const words = definition(subject)?.commands ?? ["State", "Identify", "Explain", "Analyse", "Evaluate", "Calculate"];
  const parts = draft.parts.map((p,i) => {
    const commandWord = words.find(word => p.text.toLowerCase().startsWith(word.toLowerCase() + " ")) ?? "Explain";
    const originalText = commandWord + " " + topic;
    return { ...blankPart(i), topic, commandWord, originalText };
  });
  const question = {
    number: content.questions.length+1, topic, commandWord: parts[0].commandWord, caseStudyIndex: source,
    parts: parts.map(({ label, topic, commandWord, originalText }) => ({ label, topic, commandWord, originalText, text: "", answerLines: 0, marks: 1 })),
    markScheme: [],
  };
  return applyDraft(question, draft);
}

const clipped = (name: string) => (name.length > 60 ? name.slice(0, 57) + "…" : name);

function insert(content: PaperContent, question: Question, at = content.questions.length + 1) {
  const index = Math.min(at, content.questions.length + 1) - 1;
  content.questions.splice(index, 0, { ...question, id: crypto.randomUUID() });
  return index + 1;
}

function setPages(content: PaperContent, { starts, fit }: Extract<PaperEdit, { kind: "pages" }>) {
  const before = JSON.stringify(content);
  for (const q of content.questions) {
    if (starts.includes(q.number)) q.newPage = true;
    else delete q.newPage;
  }
  if (fit) content.fit = true;
  else delete content.fit;
  if (JSON.stringify(content) === before) throw new StudioError("Make a change before saving.", "same");
}

function removeQuestion(content: PaperContent, index: number, subject: string) {
  if (content.questions.length <= 1) throw new StudioError("Add a question before removing the last one.");
  content.questions.splice(index, 1);
  const sources = content.questions.map(q => caseStudyFor(content, q));
  const keep = new Set(sources);
  if (definition(subject)) {
    for (let i = 0; i < Math.max(...sources); i++) keep.add(i);
  }
  const order = content.caseStudies.map((_, i) => i).filter(i => keep.has(i));
  content.caseStudies = order.map(i => content.caseStudies[i]);
  content.questions.forEach((q,i) => { q.caseStudyIndex = order.indexOf(sources[i]); });
}

async function previousVersion(tx: DB, id: string, content: PaperContent) {
  const [latest] = await tx.select().from(paperVersion).where(eq(paperVersion.paperId, id))
    .orderBy(desc(paperVersion.createdAt)).limit(1);
  if (latest && digest(latest.content) === digest(content)) return latest;
  const [saved] = await tx.insert(paperVersion).values({ paperId: id, label: "Before editing", content }).returning();
  return saved;
}

async function withSafePictures(data: z.infer<typeof submission>) {
  const { edit } = data;
  if (edit.kind === "edit" || edit.kind === "add") return { ...data, edit: { ...edit, draft: await checkPictures(edit.draft) } };
  if (edit.kind !== "source") return data;
  const questions = await Promise.all(edit.questions.map(async (q) => ({ ...q, draft: await checkPictures(q.draft) })));
  return { ...data, edit: { ...edit, source: await checkPictures(edit.source), questions } };
}

export async function revisePaper(userId: string, input: z.infer<typeof submission>) {
  const data = await withSafePictures(submission.parse(input));
  const { id, edit } = data;
  return writeOnce(userId, data.token, data, async tx => {
    const [row] = await tx.select().from(paper)
      .where(and(eq(paper.id, id), eq(paper.userId, userId), eq(paper.status, "ready"))).for("update");
    if (!row?.content || editorVersion(row) !== data.version) {
      throw new StudioError("This paper has changed or is unavailable. Copy any edits you want to keep, then reopen it.", "changed");
    }
    let content = structuredClone(row.content);
    for (const q of content.questions) q.id ??= questionKey(q);
    let label: string;
    let { demo, originShareId, title } = row;
    if (edit.kind === "restore") {
      const [v] = await tx.select().from(paperVersion).where(and(eq(paperVersion.id, edit.previous), eq(paperVersion.paperId, id)));
      if (!v) throw new StudioError("Choose a version of this paper from History.");
      content = v.content;
      if (row.content.title === row.title) title = content.title;
      label = edit.step ? STEPPED : "Restored an earlier version";
    } else if (edit.kind === "front") {
      const instructions = edit.instructions.map(line => line.trim()).filter(Boolean);
      const named = edit.title.trim();
      if (named === row.title && JSON.stringify(instructions) === JSON.stringify(content.instructions)) throw new StudioError("Make a change before saving.", "same");
      title = named;
      Object.assign(content, { title: named, instructions });
      label = "Edited the title and instructions";
    } else if (edit.kind === "source") {
      applySource(content, edit);
      label = "Edited " + clipped(content.caseStudies[edit.index].title);
    } else if (edit.kind === "bank") {
      const [item] = await tx.select().from(bankQuestion)
        .where(and(eq(bankQuestion.id, edit.saved), eq(bankQuestion.userId, userId))).for("share");
      const saved = item && fromBank(item);
      const { subject, unit, board, level } = row.request;
      if (!saved || saved.subject !== subject || saved.unit !== unit || saved.board !== board || saved.level !== level) {
        throw new StudioError("Choose a question from your own bank for this unit.");
      }
      checkQuestion(saved);
      const sameText = (q: Question) => q.parts.map(p => p.text.trim().toLowerCase()).join("\n");
      if (content.questions.some(q => sameText(q) === sameText(saved.question))) throw new StudioError("That question is already on the paper. Choose another one.");
      for (const q of content.questions) q.caseStudyIndex ??= caseStudyFor(content, q);
      const caseStudyIndex = attachSource(content.caseStudies, saved);
      const added = insert(content, { ...saved.question, caseStudyIndex }, edit.at);
      demo ||= saved.demo;
      originShareId ??= item.originShareId;
      label = "Added question " + added + " from the bank";
    } else if (edit.kind === "add") {
      if (!checkUnit(row.request).topics.includes(edit.topic)) throw new StudioError("Choose a topic from this unit.");
      for (const q of content.questions) q.caseStudyIndex ??= caseStudyFor(content, q);
      label = "Added question " + insert(content, writtenQuestion(content, row.request.subject, edit), edit.at);
    } else if (edit.kind === "pages") {
      setPages(content, edit);
      label = "Changed where pages end";
    } else if (edit.kind === "swap") {
      const find = edit.find.trim();
      const to = edit.to.trim();
      const uses = countUses({ ...content, title }, find);
      if (!uses) throw new StudioError("“" + find + "” isn’t on this paper. Check the spelling and capital letters.");
      if (find === to) throw new StudioError("Make a change before saving.", "same");
      for (const q of content.questions) q.caseStudyIndex ??= caseStudyFor(content, q);
      content = swapWords({ ...content, title }, find, to);
      if (content.title.length > 120 || content.questions.some(q => q.parts.some(p => plainWords(p.text).length > 2000))) throw new StudioError("That makes some of the wording too long. Choose something shorter.");
      title = content.title;
      label = "Changed “" + clipped(find) + "” to “" + clipped(to) + "”";
    } else {
      const index = content.questions.findIndex(q => q.number === edit.number);
      if (index < 0) throw new StudioError("Choose a question on this paper.");
      if (edit.kind === "edit") {
        const question = content.questions[index];
        const revised = applyDraft(question, edit.draft);
        revised.caseStudyIndex ??= caseStudyFor(content, question);
        content.questions[index] = revised;
        label = "Edited question " + edit.number;
      } else if (edit.kind === "trust") {
        const question = content.questions[index];
        if (!question.check || question.check.state === "teacher") throw new StudioError("You’ve already checked this question.");
        question.check = { state: "teacher" };
        label = "Checked the answer to question " + edit.number;
      } else if (edit.kind === "remove") {
        removeQuestion(content, index, row.request.subject);
        label = "Removed question " + edit.number;
      } else {
        const to = edit.to - 1;
        if (!content.questions[to] || to === index) throw new StudioError("This question can’t move any further.");
        const [moving] = content.questions.splice(index, 1);
        content.questions.splice(to, 0, moving);
        label = "Moved question " + edit.number + " to " + (to+1);
      }
    }
    content.questions.forEach((q,i) => { q.number = i+1; });
    content.totalMarks = paperTotal(content);
    if (edit.kind !== "restore" && content.totalMarks > Math.max(160, row.content.totalMarks)) throw new StudioError("Keep the paper within 160 marks.");
    if (countPictures(content) > Math.max(MOST_PICTURES, countPictures(row.content))) throw new StudioError(TOO_MANY);
    const request = requestForContent(row.request, content);
    const previous = await previousVersion(tx, id, edit.kind === "front" || edit.kind === "swap" ? { ...row.content, title: row.title } : row.content);
    const updatedAt = new Date(Math.max(Date.now(), previous.createdAt.getTime()+1, row.updatedAt.getTime()+1));
    const [saved] = await tx.update(paper).set({ content, request, kind: request.kind, updatedAt, demo, originShareId, title }).where(eq(paper.id, id))
      .returning({ content: paper.content, updatedAt: paper.updatedAt });
    const joins = previous.byUser && previous.label === label && (label === STEPPED || (data.join && Date.now() - previous.createdAt.getTime() < JOIN_WITHIN));
    const [kept] = joins
      ? await tx.update(paperVersion).set({ content, createdAt: updatedAt }).where(eq(paperVersion.id, previous.id)).returning({ id: paperVersion.id })
      : await tx.insert(paperVersion).values({ paperId: id, label, content, createdAt: updatedAt, byUser: true }).returning({ id: paperVersion.id });
    await tx.update(paperReview).set({ revision: sql`'edited:' || ${paperReview.revision}`, updatedAt })
      .where(and(eq(paperReview.paperId, id), ne(paperReview.state, "withdrawn"), notLike(paperReview.revision, "edited:%")));
    return [previous.id, editorVersion(saved), kept.id].join(":");
  }).then(receipt => {
    const [previous, version, saved] = receipt.split(":");
    return { previous, version, saved };
  });
}
