"use server";

import { checkAction } from "@/lib/action-input";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod/v4";
import { db } from "@/lib/db";
import { profile } from "@/lib/db/app-schema";
import { user } from "@/lib/db/auth-schema";
import { subjectLevelOptions } from "@/lib/subject-options";
import { requireUser } from "@/lib/session";

const SUBJECT_VALUES = new Set(subjectLevelOptions().map((o) => o.value));

const onboardSchema = z.object({
  title: z.string().max(10).optional(),
  displayName: z.string().trim().min(1, "Tell us what pupils call you").max(60),
  role: z.string().max(40).optional(),
  subjects: z.array(z.string()).min(1, "Pick at least one subject and level"),
  emailWhenReady: z.boolean(),
});

export type FormState = { error?: string; ok?: boolean } | undefined;

export async function completeOnboarding(_: FormState, form: FormData): Promise<FormState> {
  const s = await requireUser();
  checkAction([], form);
  const parsed = onboardSchema.safeParse({
    title: (form.get("title") as string) || undefined,
    displayName: form.get("displayName"),
    role: (form.get("role") as string) || undefined,
    subjects: form.getAll("subjects").map(String).filter((x) => SUBJECT_VALUES.has(x)),
    emailWhenReady: form.get("emailWhenReady") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form" };
  const v = parsed.data;
  await db
    .insert(profile)
    .values({ userId: s.user.id, title: v.title === "none" ? null : v.title, displayName: v.displayName, role: v.role, subjects: v.subjects, emailWhenReady: v.emailWhenReady, onboarded: true })
    .onConflictDoUpdate({
      target: profile.userId,
      set: { title: v.title === "none" ? null : v.title, displayName: v.displayName, role: v.role, subjects: v.subjects, emailWhenReady: v.emailWhenReady, onboarded: true },
    });
  if (!s.user.name) await db.update(user).set({ name: v.displayName }).where(eq(user.id, s.user.id));
  redirect("/papers/new?welcome=1");
}

const settingsSchema = z.object({
  title: z.string().max(10).optional(),
  displayName: z.string().trim().min(1).max(60),
  emailWhenReady: z.boolean(),
  subjects: z.array(z.string()),
});

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  const s = await requireUser();
  checkAction([], form);
  const parsed = settingsSchema.safeParse({
    title: (form.get("title") as string) || undefined,
    displayName: form.get("displayName"),
    emailWhenReady: form.get("emailWhenReady") === "on",
    subjects: form.getAll("subjects").map(String).filter((x) => SUBJECT_VALUES.has(x)),
  });
  if (!parsed.success) return { error: "Your name can't be empty." };
  await db
    .update(profile)
    .set({ title: parsed.data.title === "none" ? null : parsed.data.title, displayName: parsed.data.displayName, emailWhenReady: parsed.data.emailWhenReady, subjects: parsed.data.subjects })
    .where(eq(profile.userId, s.user.id));
  revalidatePath("/settings");
  return { ok: true };
}

export async function markNewsSeen() {
  const s = await requireUser();
  await db.update(profile).set({ lastSeenWhatsNew: new Date() }).where(eq(profile.userId, s.user.id));
}
