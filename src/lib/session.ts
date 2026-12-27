import "server-only";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { member, organization } from "@/lib/db/auth-schema";
import { profile } from "@/lib/db/app-schema";
import { adminEmails } from "@/lib/ops/admins";
import { SIGNED_OUT } from "@/lib/trouble";

export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

export async function requireUser() {
  const s = await getSession();
  if (s) return s;
  if ((await headers()).has("next-action")) throw Object.assign(new Error("Signed out"), { digest: SIGNED_OUT });
  redirect("/sign-in");
}

export const getProfile = cache(async (userId: string) => {
  const rows = await db.select().from(profile).where(eq(profile.userId, userId)).limit(1);
  return rows[0] ?? null;
});

export const getDepartment = cache(async (userId: string) => {
  const rows = await db
    .select({ org: organization, role: member.role, memberId: member.id })
    .from(member)
    .innerJoin(organization, eq(member.organizationId, organization.id))
    .where(eq(member.userId, userId))
    .limit(1);
  return rows[0] ?? null;
});

export async function requireTeacher() {
  const s = await requireUser();
  const [p, dept] = await Promise.all([getProfile(s.user.id), getDepartment(s.user.id)]);
  if (!p?.onboarded) redirect("/onboarding");
  return { ...s, profile: p, dept };
}

export async function isAdmin(email: string) {
  return adminEmails().includes(email.toLowerCase());
}

export async function requireAdmin() {
  const s = await requireUser();
  if (!s.user.emailVerified || !(await isAdmin(s.user.email))) redirect("/dashboard");
  return s;
}

export async function isDepartmentAdmin(userId: string, organizationId: string) {
  const rows = await db
    .select({ role: member.role })
    .from(member)
    .where(and(eq(member.userId, userId), eq(member.organizationId, organizationId)))
    .limit(1);
  const role = rows[0]?.role ?? "";
  return role === "owner" || role === "admin";
}

export function displayName(p: { title?: string | null; displayName?: string | null } | null, fallback: string) {
  if (p?.title && p.displayName) return `${p.title} ${p.displayName}`;
  return p?.displayName || fallback;
}
