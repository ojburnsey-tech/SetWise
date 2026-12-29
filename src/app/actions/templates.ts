"use server";

import { checkAction } from "@/lib/action-input";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod/v4";
import { hasPro } from "@/lib/credits";
import { db } from "@/lib/db";
import { profile, template } from "@/lib/db/app-schema";
import { FONTS, builtInTemplate } from "@/lib/templates";
import { requireTeacher } from "@/lib/session";
import type { FormState } from "./profile";

const fontIds = FONTS.map((f) => f.id) as [string, ...string[]];

const schema = z.object({
  name: z.string().trim().min(1, "Give it a name").max(40),
  headingFont: z.enum(fontIds),
  bodyFont: z.enum(fontIds),
  headingWeight: z.enum(["bold", "normal"]),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

export async function saveTemplate(_: FormState, form: FormData): Promise<FormState> {
  const { user, dept } = await requireTeacher();
  checkAction([], form);
  if (!(await hasPro(user.id, dept?.org.id))) return { error: "Your own templates are part of every paid plan. Every built-in design is free." };
  const p = schema.safeParse(Object.fromEntries(form.entries()));
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Check the form" };
  const [row] = await db.insert(template).values({ ...p.data, userId: user.id }).returning({ id: template.id });
  await db.update(profile).set({ defaultTemplateId: row.id }).where(eq(profile.userId, user.id));
  revalidatePath("/templates");
  redirect("/templates");
}

export async function setDefaultTemplate(id: string) {
  const { user } = await requireTeacher();
  checkAction([id]);
  if (!builtInTemplate(id)) {
    const own = await db.select({ id: template.id }).from(template).where(and(eq(template.id, id), eq(template.userId, user.id))).limit(1);
    if (!own.length) return;
  }
  await db.update(profile).set({ defaultTemplateId: id }).where(eq(profile.userId, user.id));
  revalidatePath("/templates");
}

export async function deleteTemplate(id: string) {
  const { user, profile: p } = await requireTeacher();
  checkAction([id]);
  await db.delete(template).where(and(eq(template.id, id), eq(template.userId, user.id)));
  if (p.defaultTemplateId === id) await db.update(profile).set({ defaultTemplateId: "minimal" }).where(eq(profile.userId, user.id));
  revalidatePath("/templates");
}
