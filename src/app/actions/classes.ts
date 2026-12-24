"use server";

import { checkAction } from "@/lib/action-input";
import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod/v4";
import { db } from "@/lib/db";
import { schoolClass } from "@/lib/db/app-schema";
import { allTopics, getSubject } from "@/lib/curriculum";
import { SUBJECT_LEVEL, moveUp } from "@/lib/curriculum/levels";
import { requireTeacher } from "@/lib/session";
import type { FormState } from "./profile";

const classSchema = z.object({
  name: z.string().trim().min(1, "Give the class a name, like 13B Business").max(60),
  subjectLevel: z.string().regex(SUBJECT_LEVEL, "Choose a subject and level"),
  yearGroup: z.string().max(20).optional(),
  pupils: z.coerce.number().int().min(0).max(60).optional(),
  topics: z.array(z.string()),
  nextAssessment: z.string().max(80).optional(),
});

function parse(form: FormData) {
  return classSchema.safeParse({
    name: form.get("name"),
    subjectLevel: form.get("subjectLevel"),
    yearGroup: (form.get("yearGroup") as string) || undefined,
    pupils: (form.get("pupils") as string) || undefined,
    topics: [...new Set(form.getAll("topics").map(String))],
    nextAssessment: (form.get("nextAssessment") as string) || undefined,
  });
}

export async function saveClass(_: FormState, form: FormData): Promise<FormState> {
  const { user } = await requireTeacher();
  checkAction([], form);
  const p = parse(form);
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Check the form" };
  const [subject, level] = p.data.subjectLevel.split(":");
  const s = getSubject(subject);
  if (!s?.available) return { error: "That subject isn't available yet" };
  if (!s.units.some((u) => u.level === level)) return { error: "Choose a level this subject is taught at" };
  if (new Set(p.data.topics).size !== p.data.topics.length || p.data.topics.some(t => !s.units.some(u => u.level === level && u.topics.includes(t)))) return {error:"Choose topics from this level."};
  const values = {
    name: p.data.name,
    board: s.board,
    subject,
    level,
    yearGroup: p.data.yearGroup ?? null,
    pupils: p.data.pupils ?? null,
    topicsCovered: p.data.topics,
    nextAssessment: p.data.nextAssessment ?? null,
  };
  const id = form.get("id") as string | null;
  if (id) {
    checkAction([id]);
    await db.update(schoolClass).set(values).where(and(eq(schoolClass.id, id), eq(schoolClass.userId, user.id)));
    revalidatePath(`/classes/${id}`);
    redirect(`/classes/${id}`);
  }
  const [row] = await db.insert(schoolClass).values({ ...values, userId: user.id }).returning({ id: schoolClass.id });
  revalidatePath("/dashboard");
  redirect(`/classes/${row.id}`);
}

export async function archiveClass(id: string) {
  const { user } = await requireTeacher();
  checkAction([id]);
  await db.update(schoolClass).set({ archivedAt: new Date() }).where(and(eq(schoolClass.id, id), eq(schoolClass.userId, user.id)));
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function toggleTopic(id: string, topic: string, on: boolean) {
  const { user } = await requireTeacher();
  checkAction([id]);
  if (typeof on !== "boolean" || typeof topic !== "string") return;
  await db.transaction(async tx => {
    const [row] = await tx.select().from(schoolClass).where(and(eq(schoolClass.id, id), eq(schoolClass.userId, user.id))).for("update");
    if (!row || !getSubject(row.subject)?.units.some(u => u.level === row.level && u.topics.includes(topic))) return;
    const set = new Set(row.topicsCovered);
    if (on) set.add(topic);
    else set.delete(topic);
    await tx.update(schoolClass).set({ topicsCovered: [...set] }).where(eq(schoolClass.id, id));
  });
  revalidatePath(`/classes/${id}`);
  revalidatePath("/dashboard");
}

const yearSchema = z.record(z.string(), z.enum(["up", "keep", "archive"]));

export async function startNewYear(form: FormData) {
  const { user } = await requireTeacher();
  checkAction([], form);
  const raw: Record<string, string> = {};
  for (const [k, v] of form.entries()) if (k.startsWith("c:")) raw[k.slice(2)] = String(v);
  const choices = yearSchema.parse(raw);
  const ids = Object.keys(choices);
  checkAction(ids);
  if (!ids.length) redirect("/dashboard");
  await db.transaction(async tx => {
    const rows = await tx.select().from(schoolClass).where(and(eq(schoolClass.userId, user.id), inArray(schoolClass.id, ids))).orderBy(schoolClass.id).for("update");
    for (const r of rows) {
      const c = choices[r.id];
      if (c === "archive") await tx.update(schoolClass).set({ archivedAt: new Date() }).where(eq(schoolClass.id, r.id));
      const next = moveUp(r.level, r.yearGroup);
      if (c === "up" && next) {
        const nextName = r.name.replace(/\b(\d{1,2})(?=[A-Za-z])/, (m) => String(Number(m) + 1));
        const taught = allTopics(r.subject, next.level).map((t) => t.topic);
        const topicsCovered = r.topicsCovered.filter((t) => taught.includes(t));
        await tx.update(schoolClass).set({ name: nextName, level: next.level, yearGroup: next.yearGroup, topicsCovered, nextAssessment: null }).where(eq(schoolClass.id, r.id));
      }
    }
  });
  revalidatePath("/dashboard");
  redirect("/dashboard");
}
