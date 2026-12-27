"use server";

import { checkAction } from "@/lib/action-input";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import * as z from "zod/v4";
import { auth } from "@/lib/auth";
import { db, type DB } from "@/lib/db";
import { creditRequest, departmentSettings, operation } from "@/lib/db/app-schema";
import { invitation, member } from "@/lib/db/auth-schema";
import { schoolPool, closing } from "@/lib/credits";
import { plainText } from "@/lib/network/types";
import { seatsFor, seatsMessage } from "@/lib/seats";
import { isDepartmentAdmin, requireTeacher, requireUser } from "@/lib/session";
import type { FormState } from "./profile";

async function withLease<T>(key: string, work: () => Promise<T>, joining?: string): Promise<T | null> {
  const lease = { state: crypto.randomUUID(), expiresAt: new Date(Date.now() + 180000) };
  const held = await db.transaction(async tx => {
    if (joining) {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"credits:" + joining}))`);
      const [existing] = await tx.select({ id: member.id }).from(member).where(eq(member.userId, joining));
      if (existing || await closing(joining, tx)) return false;
    }
    const [reserved] = await tx.insert(operation).values({ key, userId: joining, ...lease }).onConflictDoUpdate({
      target: operation.key, set: lease, setWhere: lt(operation.expiresAt, new Date()),
    }).returning({ key: operation.key });
    return Boolean(reserved);
  });
  if (!held) return null;
  try {
    return await work();
  } finally {
    await db.update(operation).set({ expiresAt: new Date(0) }).where(and(eq(operation.key, key), eq(operation.state, lease.state)));
  }
}

function slugify(s: string) {
  return `${s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "dept"}-${crypto.randomUUID().slice(0, 6)}`;
}

export async function createDepartment(_: FormState, form: FormData): Promise<FormState> {
  const { dept, user } = await requireTeacher();
  checkAction([], form);
  if (dept) return { error: "You're already in a department." };
  const p = z
    .object({ name: z.string().trim().min(2, "Name the department, for example Business").max(60), schoolName: z.string().trim().max(120).optional() })
    .safeParse({ name: form.get("name"), schoolName: (form.get("schoolName") as string) || undefined });
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Check the form" };
  if (!plainText(p.data.name)) return { error: "Leave web addresses, email addresses and phone numbers out of the department name." };
  const org = await withLease("joining:" + user.id, async () =>
    auth.api.createOrganization({ body: { name: p.data.name, slug: slugify(p.data.name) }, headers: await headers() }),
  user.id).catch(() => null);
  if (!org) return { error: "We couldn't confirm the department. Refresh this page before trying again." };
  await db.insert(departmentSettings).values({ organizationId: org.id, schoolName: p.data.schoolName ?? null }).onConflictDoNothing();
  revalidatePath("/department");
  redirect("/department");
}

export async function inviteTeacher(_: FormState, form: FormData): Promise<FormState> {
  const { user, dept } = await requireTeacher();
  checkAction([], form);
  if (!dept) return { error: "Set up a department first." };
  if (!(await isDepartmentAdmin(user.id, dept.org.id))) return { error: "Only department admins can invite colleagues." };
  const emails = Array.from(new Set(String(form.get("emails") ?? "").toLowerCase().split(/[\s,;]+/).filter(Boolean)));
  if (emails.length > 20) return { error: "Invite up to 20 people at a time." };
  if (!emails.length || !emails.every(email => z.email().max(254).safeParse(email).success)) {
    return { error: "Check each school email address before sending." };
  }
  return await withLease("seats:" + dept.org.id, async () => {
    const seats = await seatsFor(dept.org.id);
    if (seats) {
      const open = await db
        .select({ email: invitation.email })
        .from(invitation)
        .where(and(eq(invitation.organizationId, dept.org.id), eq(invitation.status, "pending"),gt(invitation.expiresAt,new Date())));
      const reinvites = new Set(open.map((o) => o.email.toLowerCase()));
      const needed = emails.filter((e) => !reinvites.has(e)).length;
      if (needed > seats.free) return { error: seatsMessage(seats) };
    }
    const h = await headers();
    const failed: string[] = [];
    for (const email of emails) {
      try {
        await auth.api.createInvitation({ body: { email, role: "member", organizationId: dept.org.id, resend: true }, headers: h });
      } catch {
        failed.push(email);
      }
    }
    revalidatePath("/department");
    if (failed.length) return { error: `Couldn't invite ${failed.join(", ")}. They may already be in a department.` };
    return { ok: true };
  }) ?? {error:"Another invitation is being processed. Try again in a moment."};
}

export async function cancelInvite(invitationId: string) {
  const {user,dept} = await requireTeacher();
  checkAction([invitationId]);
  if (!dept || !await isDepartmentAdmin(user.id,dept.org.id)) return;
  const [invite] = await db.select().from(invitation).where(and(eq(invitation.organizationId,dept.org.id),eq(invitation.id,invitationId)));
  if (!invite) return;
  await auth.api.cancelInvitation({ body: { invitationId }, headers: await headers() });
  revalidatePath("/department");
}

export async function removeTeacher(memberId: string) {
  const { user, dept } = await requireTeacher();
  checkAction([memberId]);
  if (!dept || !(await isDepartmentAdmin(user.id, dept.org.id))) return;
  const [target] = await db.select().from(member).where(and(eq(member.id,memberId),eq(member.organizationId,dept.org.id)));
  if (!target || target.role === "owner" || target.userId === user.id) return;
  await auth.api.removeMember({ body: { memberIdOrEmail: memberId, organizationId: dept.org.id }, headers: await headers() });
  revalidatePath("/department");
}

export async function makeAdmin(memberId: string) {
  const { user, dept } = await requireTeacher();
  checkAction([memberId]);
  if (!dept || !(await isDepartmentAdmin(user.id, dept.org.id))) return;
  await db.update(member).set({ role: "admin" }).where(and(eq(member.id, memberId), eq(member.organizationId, dept.org.id), eq(member.role,"member")));
  revalidatePath("/department");
}

export async function transferDepartment(memberId:string,form:FormData) {
  const {user,dept} = await requireTeacher();
  checkAction([memberId], form);
  if (!dept || dept.role !== "owner" || form.get("confirm") !== "on") return;
  await db.transaction(async tx => {
    const team = await tx.select().from(member).where(eq(member.organizationId,dept.org.id)).for("update");
    const owner = team.find(m=>m.userId===user.id && m.role==="owner");
    const target = team.find(m=>m.id===memberId && m.userId!==user.id && m.role==="admin");
    if (!owner || !target || await closing(target.userId, tx)) return;
    await tx.update(member).set({role:"owner"}).where(eq(member.id,target.id));
    await tx.update(member).set({role:"admin"}).where(eq(member.id,owner.id));
  });
  revalidatePath("/department");
}

export async function leaveDepartment() {
  const { dept } = await requireTeacher();
  if (!dept) return;
  await auth.api.leaveOrganization({ body: { organizationId: dept.org.id }, headers: await headers() });
  revalidatePath("/department");
  redirect("/dashboard");
}

export async function acceptInvite(invitationId: string) {
  const s = await requireUser();
  checkAction([invitationId]);
  const inv = (await db.select().from(invitation).where(eq(invitation.id, invitationId)).limit(1))[0];
  if (!inv || inv.status !== "pending" || inv.expiresAt <= new Date() || inv.email.toLowerCase() !== s.user.email.toLowerCase()) redirect("/dashboard");
  if (!s.user.emailVerified) redirect("/invite/" + invitationId);
  const accepted = await withLease("joining:" + s.user.id, () =>
    withLease("seats:" + inv.organizationId, async () => {
      const seats = await seatsFor(inv.organizationId);
      if (seats && seats.members >= seats.seats) return false;
      await auth.api.acceptInvitation({ body: { invitationId }, headers: await headers() });
      return true;
    }),
  s.user.id);
  if (!accepted) redirect("/invite/"+invitationId);
  redirect("/dashboard");
}

type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];

async function lockPool(tx: Tx, organizationId: string, actor: string) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"pool:" + organizationId}))`);
  const [admin] = await tx.select().from(member)
    .where(and(eq(member.organizationId, organizationId), eq(member.userId, actor))).for("share");
  return admin?.role === "admin" || admin?.role === "owner";
}

async function adjustLimit(tx: Tx, organizationId: string, userId: string, delta: number) {
  const [target] = await tx.select().from(member)
    .where(and(eq(member.organizationId, organizationId), eq(member.userId, userId))).for("share");
  if (!target) return false;
  const [settings] = await tx.select().from(departmentSettings).where(eq(departmentSettings.organizationId, organizationId)).for("update");
  const pool = await schoolPool(organizationId, tx);
  if (!pool) return false;
  const limits = { ...(settings?.memberLimits ?? {}) };
  limits[userId] = Math.max(0, Math.min(pool, Math.min(pool, limits[userId] ?? pool) + delta));
  await tx.insert(departmentSettings).values({ organizationId, memberLimits: limits })
    .onConflictDoUpdate({ target: departmentSettings.organizationId, set: { memberLimits: limits } });
  return true;
}

export async function setMemberLimit(userId: string, delta: number) {
  const { user, dept } = await requireTeacher();
  checkAction([userId]);
  if (!dept || !Number.isSafeInteger(delta) || Math.abs(delta) > 1200) return;
  await db.transaction(async tx => {
    if (await lockPool(tx, dept.org.id, user.id)) await adjustLimit(tx, dept.org.id, userId, delta);
  });
  revalidatePath("/department/credits");
}

export async function requestCredits(_: FormState, form: FormData): Promise<FormState> {
  const { user, dept } = await requireTeacher();
  checkAction([], form);
  if (!dept) return { error: "You're not in a department." };
  const amount = Number(form.get("amount") ?? 10);
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 200) return {error:"Ask for between 1 and 200 credits."};
  await db.insert(creditRequest).values({ organizationId: dept.org.id, userId: user.id, amount, reason: String(form.get("reason") ?? "").slice(0, 300) || null });
  revalidatePath("/department/credits");
  return { ok: true };
}

export async function answerRequest(id: string, approve: boolean) {
  const { user, dept } = await requireTeacher();
  checkAction([id]);
  if (!dept || typeof approve !== "boolean") return;
  await db.transaction(async tx => {
    if (!await lockPool(tx, dept.org.id, user.id)) return;
    const [r] = await tx.select().from(creditRequest).where(and(
      eq(creditRequest.status, "open"), eq(creditRequest.id, id), eq(creditRequest.organizationId, dept.org.id),
    )).for("update");
    if (!r || (approve && !await adjustLimit(tx, dept.org.id, r.userId, r.amount))) return;
    await tx.update(creditRequest).set({ status: approve ? "approved" : "declined" }).where(eq(creditRequest.id, id));
  });
  revalidatePath("/department/credits");
}
