import { SafeForm } from "@/components/ui/action-form";
import type { Metadata } from "next";
import { and, eq, gte, sql } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { answerRequest, setMemberLimit } from "@/app/actions/department";
import { PageHead } from "@/components/app/page-head";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Meter, Panel } from "@/components/ui/panel";
import { currentMonth, schoolPool, teamSpend } from "@/lib/credits";
import { db } from "@/lib/db";
import { creditEvent, creditRequest, departmentSettings } from "@/lib/db/app-schema";
import { member, user as userTable } from "@/lib/db/auth-schema";
import { isDepartmentAdmin, requireTeacher } from "@/lib/session";
import { RequestForm } from "../forms";

export const metadata: Metadata = { title: "Department credits" };

const COLOURS = ["#23439A", "#4A6BC4", "#8BA2DE", "#C3D0EF", "#6B7FB8", "#A9B8E3"];

export default async function DepartmentCredits() {
  const { user, dept } = await requireTeacher();
  if (!dept) redirect("/department");
  const admin = await isDepartmentAdmin(user.id, dept.org.id);
  const month = currentMonth();
  const settings = (await db.select().from(departmentSettings).where(eq(departmentSettings.organizationId, dept.org.id)).limit(1))[0];
  const pool = await schoolPool(dept.org.id);
  const limits = settings?.memberLimits ?? {};
  const members = await db
    .select({ userId: member.userId, name: userTable.name, email: userTable.email })
    .from(member)
    .innerJoin(userTable, eq(member.userId, userTable.id))
    .where(and(eq(member.organizationId, dept.org.id), admin ? undefined : eq(member.userId, user.id)));
  const used = await db
    .select({ userId: creditEvent.userId, total: sql<number>`coalesce(sum(${creditEvent.amount}),0)::int`, papers: sql<number>`count(distinct ${creditEvent.paperId})::int` })
    .from(creditEvent)
    .where(and(eq(creditEvent.organizationId, dept.org.id), gte(creditEvent.createdAt, month.start)))
    .groupBy(creditEvent.userId);
  const byUser = new Map(used.map((u) => [u.userId, { total: Number(u.total), papers: Number(u.papers) }]));
  const totalUsed = await teamSpend(dept.org.id, month);
  const requests = admin
    ? await db
        .select({ id: creditRequest.id, amount: creditRequest.amount, reason: creditRequest.reason, name: userTable.name, email: userTable.email })
        .from(creditRequest)
        .innerJoin(userTable, eq(creditRequest.userId, userTable.id))
        .where(and(eq(creditRequest.organizationId, dept.org.id), eq(creditRequest.status, "open")))
    : [];
  if (!pool) {
    return (
      <>
        <PageHead back={{ href: "/department", label: "Department" }} title="Department credits" lede={dept.org.name} />
        <Notice tone="info">The shared pool starts when your school joins the School plan. Until then, each teacher uses their own credits. <Link href="/plans">See the plans</Link></Notice>
      </>
    );
  }
  return (
    <>
      <PageHead back={{ href: "/department", label: "Department" }} title="Department credits" lede={`${dept.org.name} · refills on 1 ${month.end.toLocaleDateString("en-GB", { month: "long", timeZone: "Europe/London" })} · unused credits don't carry over`} />
      <Panel className="mb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="m-0 text-[19px] font-[650]">
            {totalUsed.toLocaleString("en-GB")} of {pool.toLocaleString("en-GB")} credits used in {month.name}
          </h2>
        </div>
        <div role="img" aria-label={`Credits used by each teacher: ${members.map((m) => `${m.name || m.email} ${byUser.get(m.userId)?.total ?? 0}`).join(", ")}`} className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-[rgb(35_67_154/0.12)]">
          {members.map((m, i) => (
            <div key={m.userId} style={{ width: `${((byUser.get(m.userId)?.total ?? 0) / Math.max(1, pool)) * 100}%`, background: COLOURS[i % COLOURS.length] }} />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-4 text-[13px] text-text-2">
          {members.map((m, i) => (
            <span key={m.userId} className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: COLOURS[i % COLOURS.length] }} />
              {m.name || m.email}
            </span>
          ))}
        </div>
      </Panel>
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_340px]">
        <Panel>
          <h2 className="m-0 mb-1 text-[19px] font-[650]">{admin ? "Each teacher" : "Your share"}</h2>
          <ul className="m-0 flex list-none flex-col p-0">
            {members.map((m) => {
              const u = byUser.get(m.userId) ?? { total: 0, papers: 0 };
              const lim = Math.min(pool, limits[m.userId] ?? pool);
              return (
                <li key={m.userId} className="flex flex-wrap items-center gap-3 border-t border-line py-3 first:border-t-0">
                  <span className="min-w-40 flex-1">
                    <span className="block font-semibold">{m.name || m.email}</span>
                    <span className="block text-[13px] text-text-3">
                      {u.total} used · {u.papers} papers
                    </span>
                  </span>
                  <div className="w-32">
                    <Meter value={u.total} max={lim} label={`${m.name || m.email} credits used`} />
                  </div>
                  <span className="flex items-center gap-1">
                    {admin ? (
                      <SafeForm action={setMemberLimit.bind(null, m.userId, -10)}>
                        <Button type="submit" variant="ghost" size="sm" aria-label={`Lower ${m.name || m.email}'s limit`}>
                          −
                        </Button>
                      </SafeForm>
                    ) : null}
                    <span className="min-w-16 text-center tabular-nums">{lim}</span>
                    {admin ? (
                      <SafeForm action={setMemberLimit.bind(null, m.userId, 10)}>
                        <Button type="submit" variant="ghost" size="sm" aria-label={`Raise ${m.name || m.email}'s limit`}>
                          +
                        </Button>
                      </SafeForm>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        </Panel>
        <div className="flex flex-col gap-4">
          {requests.map((r) => (
            <Panel key={r.id} className="flex flex-col gap-2">
              <p className="m-0">
                <strong>{r.name || r.email}</strong> asked for {r.amount} more credits{r.reason ? ` for ${r.reason}` : ""}.
              </p>
              <div className="flex gap-2">
                <SafeForm action={answerRequest.bind(null, r.id, true)}>
                  <Button type="submit" size="sm">
                    Give {r.amount}
                  </Button>
                </SafeForm>
                <SafeForm action={answerRequest.bind(null, r.id, false)}>
                  <Button type="submit" size="sm" variant="ghost">
                    Not now
                  </Button>
                </SafeForm>
              </div>
            </Panel>
          ))}
          {!admin ? (
            <Panel>
              <h2 className="m-0 mb-3 text-[17px] font-[650]">Need more?</h2>
              <RequestForm />
            </Panel>
          ) : null}
        </div>
      </div>
    </>
  );
}
