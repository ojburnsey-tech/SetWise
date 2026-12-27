import { SafeForm } from "@/components/ui/action-form";
import type { Metadata } from "next";
import Link from "next/link";
import { and, eq, gt, gte, sql } from "drizzle-orm";
import { cancelInvite, leaveDepartment, makeAdmin, removeTeacher, transferDepartment } from "@/app/actions/department";
import { PageHead } from "@/components/app/page-head";
import { Button, ButtonLink } from "@/components/ui/button";
import { Panel, Pill } from "@/components/ui/panel";
import { currentMonth } from "@/lib/credits";
import { db } from "@/lib/db";
import { creditEvent } from "@/lib/db/app-schema";
import { invitation, member, organization, user as userTable } from "@/lib/db/auth-schema";
import { isDepartmentAdmin, requireTeacher } from "@/lib/session";
import { CreateDepartmentForm, InviteForm } from "./forms";

export const metadata: Metadata = { title: "Department" };

export default async function Department() {
  const { user, dept } = await requireTeacher();
  if (!dept) {
    const invitations = user.emailVerified ? await db.select({ id:invitation.id, team:organization.name })
      .from(invitation).innerJoin(organization,eq(invitation.organizationId,organization.id))
      .where(and(eq(invitation.email,user.email.toLowerCase()),eq(invitation.status,"pending"),gt(invitation.expiresAt,new Date()))) : [];
    return (
      <div className="max-w-2xl">
        <PageHead back={{ href: "/school", label: "School" }} title="Set up your department" lede="Share papers and a school template, and let the school pay for everyone's credits." />
        {invitations.length > 0 && <Panel className="mb-5 space-y-3">
          <h2 className="text-xl font-semibold">Invitations</h2>
          {invitations.map(i => <Link key={i.id} href={"/invite/" + i.id} className="block font-semibold underline underline-offset-4">View invitation from {i.team}</Link>)}
        </Panel>}
        <Panel>
          <CreateDepartmentForm />
        </Panel>
      </div>
    );
  }
  const admin = await isDepartmentAdmin(user.id, dept.org.id);
  const month = currentMonth();
  const members = await db
    .select({ id: member.id, userId: member.userId, role: member.role, name: userTable.name, email: userTable.email })
    .from(member)
    .innerJoin(userTable, eq(member.userId, userTable.id))
    .where(eq(member.organizationId, dept.org.id));
  const used = await db
    .select({ userId: creditEvent.userId, total: sql<number>`coalesce(sum(${creditEvent.amount}),0)::int` })
    .from(creditEvent)
    .where(and(eq(creditEvent.organizationId, dept.org.id), gte(creditEvent.createdAt, month.start)))
    .groupBy(creditEvent.userId);
  const usedBy = new Map(used.map((u) => [u.userId, Number(u.total)]));
  const invites = admin ? await db.select().from(invitation).where(and(eq(invitation.organizationId, dept.org.id), eq(invitation.status, "pending"))) : [];
  return (
    <>
      <PageHead back={{ href: "/school", label: "School" }} title={dept.org.name} lede={`${members.length} teacher${members.length === 1 ? "" : "s"} · ${month.name}`} actions={
        <>
          <ButtonLink href="/library?scope=department" variant="outline">Shared papers</ButtonLink>
          <ButtonLink href="/department/folders">Department folders</ButtonLink>
        </>
      } />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Panel className="min-w-0">
          <h2 className="text-[19px] font-[650]">Department members</h2>
          <ul className="mt-2 divide-y divide-line">
            {members.map((m) => {
              const showDetails = admin || user.id === m.userId;
              return (
                <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
                  <div className="min-w-0 flex-[1_1_14rem]">
                    <span className="block font-semibold">
                      {m.name || (showDetails ? m.email : "Teacher")}
                      {m.userId === user.id ? " (you)" : ""}
                    </span>
                    {showDetails && m.name ? <span className="block text-sm text-text-3">{m.email}</span> : null}
                  </div>
                  <Pill tone={m.role === "member" ? "grey" : "ink"}>{m.role === "owner" ? "Head" : m.role === "admin" ? "Admin" : "Teacher"}</Pill>
                  {showDetails ? <span className="text-sm tabular-nums">Credits used this month {usedBy.get(m.userId) ?? 0}</span> : null}
                  {dept.role === "owner" && m.role === "admin" && user.id !== m.userId ? (
                    <SafeForm action={transferDepartment.bind(null, m.id)} className="flex flex-wrap items-center gap-2">
                      <label className="text-sm"><input name="confirm" type="checkbox" required /> Make {m.name || m.email} head and keep me as admin</label>
                      <Button type="submit" variant="ghost" size="sm">Transfer ownership</Button>
                    </SafeForm>
                  ) : null}
                  {admin && m.userId !== user.id && m.role === "member" ? (
                    <div className="flex flex-wrap gap-1">
                      <SafeForm action={makeAdmin.bind(null, m.id)}>
                        <Button type="submit" variant="ghost" size="sm" aria-label={`Make ${m.name || m.email} an admin`}>Make admin</Button>
                      </SafeForm>
                      <SafeForm action={removeTeacher.bind(null, m.id)}>
                        <Button type="submit" variant="ghost" size="sm" aria-label={`Remove ${m.name || m.email}`}>Remove</Button>
                      </SafeForm>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {invites.length ? (
            <div className="border-t border-line px-5 py-4">
              <h2 className="m-0 mb-2 text-[15px] font-[650]">Waiting to join</h2>
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {invites.map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-2 text-sm">
                    <span>
                      {i.email} <span className="text-text-3">· expires {i.expiresAt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                    </span>
                    {admin ? (
                      <SafeForm action={cancelInvite.bind(null, i.id)}>
                        <Button type="submit" variant="ghost" size="sm">
                          Cancel
                        </Button>
                      </SafeForm>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Panel>
        <div className="flex flex-col gap-4">
          {admin ? (
            <Panel>
              <h2 className="m-0 mb-3 text-[19px] font-[650]">Invite colleagues</h2>
              <InviteForm />
            </Panel>
          ) : null}
          <Panel className="flex flex-col gap-2">
            <Link href="/department/credits" className="font-semibold">
              Department credits
            </Link>
            <Link href="/school" className="font-semibold">
              School name and crest
            </Link>
          </Panel>
          {members.find((m) => m.userId === user.id)?.role !== "owner" ? (
            <SafeForm action={leaveDepartment}>
              <Button type="submit" variant="ghost" size="sm">
                Leave {dept.org.name}
              </Button>
            </SafeForm>
          ) : null}
        </div>
      </div>
    </>
  );
}
