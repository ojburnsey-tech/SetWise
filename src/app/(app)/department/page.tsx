import type { Metadata } from "next";
import Link from "next/link";
import { and, eq, gte, sql } from "drizzle-orm";
import { cancelInvite, leaveDepartment, makeAdmin, removeTeacher, transferDepartment } from "@/app/actions/department";
import { Button } from "@/components/ui/button";
import { Panel, PageTitle, Pill } from "@/components/ui/panel";
import { currentTerm } from "@/lib/credits";
import { db } from "@/lib/db";
import { creditEvent } from "@/lib/db/app-schema";
import { invitation, member, user as userTable } from "@/lib/db/auth-schema";
import { isDepartmentAdmin, requireTeacher } from "@/lib/session";
import { CreateDepartmentForm, InviteForm } from "./forms";

export const metadata: Metadata = { title: "Department" };

export default async function Department() {
  const { user, dept } = await requireTeacher();
  if (!dept) {
    return (
      <div className="max-w-2xl">
        <PageTitle title="Set up your department" lede="Share papers and a school template, and let the school pay for everyone's credits." />
        <Panel>
          <CreateDepartmentForm />
        </Panel>
      </div>
    );
  }
  const admin = await isDepartmentAdmin(user.id, dept.org.id);
  const term = currentTerm();
  const members = await db
    .select({ id: member.id, userId: member.userId, role: member.role, name: userTable.name, email: userTable.email })
    .from(member)
    .innerJoin(userTable, eq(member.userId, userTable.id))
    .where(eq(member.organizationId, dept.org.id));
  const used = await db
    .select({ userId: creditEvent.userId, total: sql<number>`coalesce(sum(${creditEvent.amount}),0)::int` })
    .from(creditEvent)
    .where(and(eq(creditEvent.organizationId, dept.org.id), gte(creditEvent.createdAt, term.start)))
    .groupBy(creditEvent.userId);
  const usedBy = new Map(used.map((u) => [u.userId, Number(u.total)]));
  const invites = await db.select().from(invitation).where(and(eq(invitation.organizationId, dept.org.id), eq(invitation.status, "pending")));
  return (
    <>
      <PageTitle title={dept.org.name} lede={`${members.length} teacher${members.length === 1 ? "" : "s"} · ${term.name}`} />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <Panel className="p-0">
          <table className="w-full border-separate border-spacing-0 text-[15px]">
            <thead>
              <tr>
                <th scope="col" className="w-[52%] px-5 py-3 text-left text-[13px] font-semibold text-text-3">
                  Teacher
                </th>
                <th scope="col" className="w-[18%] px-3 py-3 text-left text-[13px] font-semibold text-text-3">
                  Role
                </th>
                <th scope="col" className="w-[14%] px-3 py-3 text-right text-[13px] font-semibold text-text-3">
                  Credits
                </th>
                <th scope="col" className="w-[16%] px-5 py-3 text-right text-[13px] font-semibold text-text-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <th scope="row" className="border-t border-line px-5 py-3 text-left font-normal">
                    <span className="block font-semibold">
                      {m.name || m.email}
                      {m.userId === user.id ? " (you)" : ""}
                    </span>
                    <span className="block text-[13px] text-text-3">{m.email}</span>
                  </th>
                  <td className="border-t border-line px-3 py-3">
                    <Pill tone={m.role === "member" ? "grey" : "ink"}>{m.role === "owner" ? "Head" : m.role === "admin" ? "Admin" : "Teacher"}</Pill>
                  </td>
                  <td className="border-t border-line px-3 py-3 text-right tabular-nums">{usedBy.get(m.userId) ?? 0}</td>
                  <td className="border-t border-line px-5 py-3 text-right">
                    {dept.role === "owner" && m.role === "admin" && user.id !== m.userId ? (
                      <form action={transferDepartment.bind(null,m.id)}>
                        <label className="text-sm"><input name="confirm" type="checkbox" required /> Make {m.name || m.email} head and keep me as admin</label>
                        <Button type="submit" variant="ghost" size="sm">Transfer ownership</Button>
                      </form>
                    ) : null}
                    {admin && m.userId !== user.id && m.role === "member" ? (
                      <span className="flex justify-end gap-1">
                        <form action={makeAdmin.bind(null, m.id)}>
                          <Button type="submit" variant="ghost" size="sm">
                            Make admin
                          </Button>
                        </form>
                        <form action={removeTeacher.bind(null, m.id)}>
                          <Button type="submit" variant="ghost" size="sm">
                            Remove
                          </Button>
                        </form>
                      </span>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
                      <form action={cancelInvite.bind(null, i.id)}>
                        <Button type="submit" variant="ghost" size="sm">
                          Cancel
                        </Button>
                      </form>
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
            <Link href="/library?scope=department" className="font-semibold">
              Shared papers
            </Link>
          </Panel>
          {members.find((m) => m.userId === user.id)?.role !== "owner" ? (
            <form action={leaveDepartment}>
              <Button type="submit" variant="ghost" size="sm">
                Leave {dept.org.name}
              </Button>
            </form>
          ) : null}
        </div>
      </div>
    </>
  );
}
