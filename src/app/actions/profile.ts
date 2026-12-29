"use server";

import { checkAction } from "@/lib/action-input";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod/v4";
import { recordAgreement } from "@/lib/agreements";
import { db } from "@/lib/db";
import { profile } from "@/lib/db/app-schema";
import { user } from "@/lib/db/auth-schema";
import { disconnectGoogle } from "@/lib/google";
import { subjectLevelOptions } from "@/lib/subject-options";
import { requireUser } from "@/lib/session";

const SUBJECT_VALUES = new Set(subjectLevelOptions().map((o) => o.value));

const title = z.enum(["none", "Mr", "Mrs", "Ms", "Miss", "Mx", "Dr"]).optional();
const subjects = z.array(z.string().refine(value => SUBJECT_VALUES.has(value))).max(SUBJECT_VALUES.size).refine(values => new Set(values).size === values.length);

const onboardSchema = z.object({
  title,
  displayName: z.string().trim().min(1, "Tell us what pupils call you").max(60),
  role: z.enum(["teacher", "head", "tutor", "other"]).optional(),
  subjects: subjects.refine(values => values.length > 0, "Pick at least one subject and level"),
  emailWhenReady: z.boolean(),
  agree: z.boolean().refine(Boolean, "Tick the box to agree to the terms before you continue"),
});

export type FormState = { error?: string; ok?: boolean } | undefined;

export async function completeOnboarding(_: FormState, form: FormData): Promise<FormState> {
  const s = await requireUser();
  checkAction([], form);
  const parsed = onboardSchema.safeParse({
    title: (form.get("title") as string) || undefined,
    displayName: form.get("displayName"),
    role: (form.get("role") as string) || undefined,
    subjects: form.getAll("subjects").map(String),
    emailWhenReady: form.get("emailWhenReady") === "on",
    agree: form.get("agree") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form" };
  const v = parsed.data;
  await recordAgreement(s.user.id, ["terms", "privacy-notice-shown"]);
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
  title,
  displayName: z.string().trim().min(1).max(60),
  emailWhenReady: z.boolean(),
  subjects,
});

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  const s = await requireUser();
  checkAction([], form);
  const parsed = settingsSchema.safeParse({
    title: (form.get("title") as string) || undefined,
    displayName: form.get("displayName"),
    emailWhenReady: form.get("emailWhenReady") === "on",
    subjects: form.getAll("subjects").map(String),
  });
  if (!parsed.success) return { error: "Check your name, title and subjects." };
  await db
    .update(profile)
    .set({ title: parsed.data.title === "none" ? null : parsed.data.title, displayName: parsed.data.displayName, emailWhenReady: parsed.data.emailWhenReady, subjects: parsed.data.subjects })
    .where(eq(profile.userId, s.user.id));
  revalidatePath("/settings");
  return { ok: true };
}

export async function disconnectClassroom() {
  const s = await requireUser();
  await disconnectGoogle(s.user.id);
  revalidatePath("/settings");
}

export async function markNewsSeen() {
  const s = await requireUser();
  await db.update(profile).set({ lastSeenWhatsNew: new Date() }).where(eq(profile.userId, s.user.id));
}
