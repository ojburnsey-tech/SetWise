import "server-only";
import { and, eq, sql, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { classroomPost } from "@/lib/db/app-schema";
import {
  GoogleError, changeItem, findItem, postItem, readItem, removeItem, scheduleScheme, uploadPdf, type ClassroomKind,
} from "@/lib/google";

const SENDING_MS = 90_000;

export type Send = {
  userId: string;
  paperId: string;
  courseId: string;
  kind: ClassroomKind;
  title: string;
  description: string;
  due: { date: string; time: string } | null;
  dueAt: Date | null;
  draft: boolean;
  separate: boolean;
  maxPoints: number;
  revision: string;
  paper: Uint8Array;
  scheme: (() => Promise<Uint8Array>) | null;
};

export type Sent = { state: "draft" | "posted"; link: string; again: boolean; schemeFailed: boolean };

export class ClassroomError extends Error {}

type Row = typeof classroomPost.$inferSelect;

const gone = (error: unknown) => error instanceof GoogleError && error.status === 404;
const refused = (error: unknown) => error instanceof GoogleError && error.status < 500;

async function reserve(send: Send): Promise<{ row: Row; before: Row | null }> {
  const { userId, paperId, courseId, kind, title, revision } = send;
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${["classroom", paperId, courseId, kind].join(":")}))`);
    const place = and(eq(classroomPost.paperId, paperId), eq(classroomPost.courseId, courseId), eq(classroomPost.kind, kind));
    const [before] = await tx.select().from(classroomPost).where(place);
    if (before?.state === "sending" && Date.now() - before.updatedAt.getTime() < SENDING_MS) {
      throw new ClassroomError("This paper is still being sent. Give it a minute, then look again.");
    }
    const fresh = { state: "sending" as const, title, revision, updatedAt: new Date() };
    if (!before) {
      const [row] = await tx.insert(classroomPost).values({ userId, paperId, courseId, kind, ...fresh }).returning();
      return { row, before: null };
    }
    const start = send.separate && before.itemId ? { fileId: null, itemId: null, link: null, schemeFileId: null, schemeItemId: null } : {};
    const [row] = await tx.update(classroomPost).set({ ...fresh, ...start }).where(eq(classroomPost.id, before.id)).returning();
    return { row, before };
  });
}

export async function sendToClassroom(token: string, send: Send): Promise<Sent> {
  const { row, before } = await reserve(send);
  const save = (values: Partial<Row>) => db.update(classroomPost).set({ ...values, updatedAt: new Date() }).where(eq(classroomPost.id, row.id));
  const putBack = async () => {
    if (before) {
      const { id, ...values } = before;
      await db.update(classroomPost).set(values).where(eq(classroomPost.id, id));
    } else await db.delete(classroomPost).where(eq(classroomPost.id, row.id));
  };
  const post = { title: send.title, description: send.description, kind: send.kind, due: send.due, draft: send.draft, maxPoints: send.maxPoints };
  let { fileId, itemId } = row;
  let live = null;
  try {
    live = itemId ? await readItem(token, send.courseId, send.kind, itemId)
      : fileId ? await findItem(token, send.courseId, send.kind, fileId) : null;
  } catch (error) {
    await putBack();
    throw error;
  }
  itemId = live?.id ?? null;
  const published = live?.state === "PUBLISHED";
  const again = Boolean(live);
  let replaced: string | null = null;
  if (!live) fileId = null;
  try {
    fileId = await uploadPdf(token, `${send.title}.pdf`, send.paper, fileId ?? undefined);
  } catch (error) {
    if (!gone(error) || !fileId) {
      await putBack();
      throw error;
    }
    if (published) {
      await putBack();
      throw new ClassroomError("The paper's file is no longer in your Google Drive. Delete the post in Classroom, then post the paper again.");
    }
    replaced = itemId;
    itemId = null;
    try {
      fileId = await uploadPdf(token, `${send.title}.pdf`, send.paper);
    } catch (second) {
      await putBack();
      throw second;
    }
  }
  await save({ fileId, itemId, link: live?.alternateLink ?? null, ...(again && !replaced ? {} : { schemeFileId: null, schemeItemId: null }) });
  let item;
  try {
    item = itemId ? await changeItem(token, send.courseId, itemId, post) : await postItem(token, send.courseId, { ...post, fileId });
  } catch (error) {
    if (refused(error) && !again) await db.delete(classroomPost).where(eq(classroomPost.id, row.id));
    else await save({ state: itemId ? (published ? "posted" : "draft") : "unsure", ...(itemId && before ? { revision: before.revision } : {}) });
    throw refused(error) ? error : new ClassroomError("Google didn't confirm this. Press the button again and we'll check Classroom first, so nothing is posted twice.");
  }
  if (replaced) await removeItem(token, send.courseId, send.kind, replaced).catch(() => console.warn("[classroom] An empty draft could not be removed"));
  const state = send.draft && !published ? "draft" : "posted";
  await save({ state, itemId: item.id, link: item.alternateLink });
  let schemeFailed = false;
  if (send.scheme && state === "posted" && send.dueAt) {
    try {
      const saved = again && !replaced ? row : { schemeFileId: null, schemeItemId: null };
      let schemeItem = saved.schemeItemId;
      let schemeFile = saved.schemeFileId;
      const name = `${send.title}: mark scheme`;
      if (schemeFile && !schemeItem) schemeItem = (await findItem(token, send.courseId, "material", schemeFile))?.id ?? null;
      if (!schemeItem) schemeFile = null;
      schemeFile = await uploadPdf(token, `${send.title} mark scheme.pdf`, await send.scheme(), schemeFile ?? undefined);
      await save({ schemeFileId: schemeFile, schemeItemId: schemeItem });
      const scheduled = await scheduleScheme(token, send.courseId, { title: name, fileId: schemeFile, at: send.dueAt, itemId: schemeItem });
      await save({ schemeItemId: scheduled.id });
    } catch {
      schemeFailed = true;
    }
  }
  return { state, link: item.alternateLink, again, schemeFailed };
}

export async function classroomPosts(paperId: string, userId: string) {
  return db.select({
    courseId: classroomPost.courseId, kind: classroomPost.kind, state: classroomPost.state, link: classroomPost.link,
    revision: classroomPost.revision, updatedAt: classroomPost.updatedAt, title: classroomPost.title,
  }).from(classroomPost).where(and(eq(classroomPost.paperId, paperId), eq(classroomPost.userId, userId))).orderBy(desc(classroomPost.updatedAt));
}
