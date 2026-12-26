import type { Metadata } from "next";
import { and, count, desc, eq, gte, isNull, sql } from "drizzle-orm";
import { PageHead } from "@/components/app/page-head";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { db } from "@/lib/db";
import { contract, creditEvent, legalNotice, paper, profile, questionReport, subscription } from "@/lib/db/app-schema";
import { user } from "@/lib/db/auth-schema";
import { networkOn, openReports } from "@/lib/network/access";
import { requireAdmin } from "@/lib/session";
import { subjectLevelLabel } from "@/lib/subject-options";

export const metadata: Metadata = { title: "Admin" };

function daysAgo(n: number) {
  return new Date(Date.now() - n * 86400000);
}

export default async function Admin() {
  await requireAdmin();
  const week = daysAgo(7);
  const [[users], [newUsers], [paying], [papersWeek], [failedWeek]] = await Promise.all([
    db.select({ n: count() }).from(user),
    db.select({ n: count() }).from(user).where(gte(user.createdAt, week)),
    db.select({ n: count() }).from(subscription).where(sql`${subscription.status} in ('active','trialing')`),
    db.select({ n: count() }).from(paper).where(gte(paper.createdAt, week)),
    db.select({ n: count() }).from(paper).where(and(gte(paper.createdAt, week), eq(paper.status, "failed"))),
  ]);
  const costs = await db
    .select({ reason: creditEvent.reason, n: count(), pence: sql<number>`round(coalesce(sum(coalesce(${creditEvent.costMicropence}/1000000.0,${creditEvent.costPence})),0))::int` })
    .from(creditEvent)
    .where(and(gte(creditEvent.createdAt, daysAgo(30)), sql`${creditEvent.amount} >= 0`))
    .groupBy(creditEvent.reason);
  const choices = await db.select({ subjects: profile.subjects }).from(profile);
  const tally = new Map<string, number>();
  for (const value of choices.flatMap((c) => c.subjects)) tally.set(value, (tally.get(value) ?? 0) + 1);
  const picked = [...tally].map(([value, n]) => ({ value, n })).sort((x, y) => y.n - x.n).slice(0, 10);
  const reports = await db.select().from(questionReport).where(eq(questionReport.resolved, false)).orderBy(desc(questionReport.createdAt)).limit(20);
  const [[refundsDue], [unsent]] = await Promise.all([
    db.select({ n: count() }).from(contract).where(eq(contract.refund, "due")),
    db.select({ n: count() }).from(legalNotice).where(isNull(legalNotice.sentAt)),
  ]);
  const waiting = networkOn() ? await openReports() : 0;
  const tiles = [
    ["Teachers signed up", users.n, `+${newUsers.n} this week`],
    ["Paying", paying.n, "active subscriptions"],
    ["Papers this week", papersWeek.n, `${failedWeek.n} didn't finish`],
  ] as const;
  const totalPence = costs.reduce((a, c) => a + Number(c.pence), 0);
  return (
    <>
      <PageHead title="How Setwise is doing" />
      <div className="mb-4 flex flex-wrap gap-3">
        <ButtonLink href="/admin/status" variant="outline" prefetch={false}>Launch status</ButtonLink>
        <ButtonLink href="/admin/activity" variant="outline" prefetch={false}>Teacher activity</ButtonLink>
      </div>
      {refundsDue.n ? <div className="mb-4"><Notice tone="danger">{refundsDue.n} 14-day refund{refundsDue.n === 1 ? " is" : "s are"} still owed. Finish in Stripe within 14 days of the cancellation.</Notice></div> : null}
      {networkOn() ? (
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <ButtonLink href="/admin/reports" variant={waiting ? "danger" : "outline"} size="sm">Reports about teachers ({waiting})</ButtonLink>
        </div>
      ) : null}
      {unsent.n ? <div className="mb-4"><Notice tone="danger">{unsent.n} legal email{unsent.n === 1 ? " hasn't" : "s haven't"} been sent. Check Resend.</Notice></div> : null}
      <div className="grid gap-4 sm:grid-cols-3">
        {tiles.map(([l, v, n]) => (
          <Panel key={l}>
            <h2 className="m-0 text-sm font-semibold text-text-2">{l}</h2>
            <p className="m-0 mt-1 text-[32px] font-[680] tracking-[-0.03em] tabular-nums">{v}</p>
            <p className="m-0 text-[13px] text-text-3">{n}</p>
          </Panel>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel className="p-0">
          <h2 className="m-0 px-5 pt-5 text-[19px] font-[650]">Estimated AI cost, last 30 days</h2>
          <table className="mt-2 w-full border-separate border-spacing-0 text-[15px]">
            <thead>
              <tr>
                <th scope="col" className="w-[46%] px-5 py-2 text-left text-[13px] font-semibold text-text-3">
                  Type
                </th>
                <th scope="col" className="w-[18%] px-3 py-2 text-right text-[13px] font-semibold text-text-3">
                  Made
                </th>
                <th scope="col" className="w-[18%] px-3 py-2 text-right text-[13px] font-semibold text-text-3">
                  Each
                </th>
                <th scope="col" className="w-[18%] px-5 py-2 text-right text-[13px] font-semibold text-text-3">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {costs.map((c) => (
                <tr key={c.reason}>
                  <th scope="row" className="border-t border-line px-5 py-2.5 text-left font-normal">
                    {c.reason}
                  </th>
                  <td className="border-t border-line px-3 py-2.5 text-right tabular-nums">{c.n}</td>
                  <td className="border-t border-line px-3 py-2.5 text-right tabular-nums">{c.n ? `${(Number(c.pence) / Number(c.n)).toFixed(1)}p` : "—"}</td>
                  <td className="border-t border-line px-5 py-2.5 text-right tabular-nums">£{(Number(c.pence) / 100).toFixed(2)}</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="border-t border-line px-5 py-2.5 text-left">
                  Total
                </th>
                <td className="border-t border-line" />
                <td className="border-t border-line" />
                <td className="border-t border-line px-5 py-2.5 text-right font-semibold tabular-nums">£{(totalPence / 100).toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </Panel>
        <Panel>
          <h2 className="m-0 mb-2 text-[19px] font-[650]">Question reports</h2>
          {reports.length ? (
            <ul className="m-0 flex list-none flex-col p-0">
              {reports.map((r) => (
                <li key={r.id} className="border-t border-line py-2.5 first:border-t-0">
                  <span className="font-semibold">Question {r.questionNumber}</span>{" "}
                  <span className="text-[13px] text-text-3">paper {r.paperId.slice(0, 8)}</span>{" "}
                  · {r.reasons.join(", ")}
                  {r.note ? <span className="block text-sm text-text-2">{r.note}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 text-text-2">No open reports.</p>
          )}
        </Panel>
        <Panel>
          <h2 className="m-0 mb-2 text-[19px] font-[650]">Subjects teachers picked</h2>
          <p className="m-0 mb-2 text-sm text-text-2">The ten most chosen when signing up or in settings.</p>
          <ul className="m-0 flex list-none flex-col p-0">
            {picked.map((w) => (
              <li key={w.value} className="flex justify-between border-t border-line py-2.5 first:border-t-0">
                <span>{subjectLevelLabel(w.value)}</span>
                <span className="tabular-nums">{w.n}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
