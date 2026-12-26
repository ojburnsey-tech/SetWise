import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle, Panel } from "@/components/ui/panel";
import { activitySummary } from "@/lib/measurement/activity";
import { requireAdmin, requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Teacher activity", robots: { index: false } };

export default async function TeacherActivity() {
  await requireTeacher();
  await requireAdmin();
  const now = new Date();
  const report = await activitySummary(now);
  const rows = [
    ["Sign-ups", report.signUps, "New accounts created."],
    ["First papers", report.firstPapers, "Teachers completing their first original paper, including papers built from the question bank. Copies and later versions are excluded."],
    ["Downloads", report.downloads, report.downloads
      ? "Paper and mark scheme files served as PDF or Word. Repeat requests count. Public samples are excluded. A response cannot tell us whether someone opened the file."
      : "The optional daily counter is off. Switch it on to start counting paper and mark scheme downloads."],
    ["Returns", report.returns, "Teachers with a sign-in, session refresh, paper start or edit on a later UTC date than sign-up. Each teacher counts once per column."],
    ["Upgrades", report.upgrades, "First recorded Pro or School contract with a price, counted once per account or school. Renewals and extra seats do not add upgrades."],
  ] as const;
  const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(now);
  return (
    <div className="max-w-3xl">
      <p className="mb-3 px-1 text-sm"><Link href="/admin">Back to admin</Link></p>
      <PageTitle title="Teacher activity" lede={`Today is ${day} in UTC. Compare the last seven complete days with the seven days before them.`} />
      <Panel className="max-sm:p-3">
        <table className="w-full table-fixed border-collapse text-right text-sm tabular-nums sm:text-base">
          <caption className="sr-only">Teacher activity</caption>
          <thead>
            <tr className="border-b border-line align-bottom text-[13px] text-text-2 sm:text-sm">
              <th scope="col" className="w-[36%] py-3 text-left">Measure</th>
              <th scope="col" className="py-3">Today</th>
              <th scope="col" className="py-3">Last 7 days</th>
              <th scope="col" className="py-3">Prior 7 days</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, values]) => (
              <tr key={label} className="border-b border-line last:border-0">
                <th scope="row" className="py-3 pr-1 text-left font-semibold">{label}</th>
                {(["today", "last", "previous"] as const).map(period => (
                  <td key={period} className="py-3 wrap-anywhere">{values ? values[period].toLocaleString("en-GB") : "Off"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      <section className="mt-7 px-1">
        <h2 className="text-xl font-semibold">How to read the counts</h2>
        <dl className="mt-3 space-y-3">
          {rows.map(([label, , description]) => (
            <div key={label}>
              <dt className="font-semibold">{label}</dt>
              <dd className="m-0 text-text-2">{description}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-sm text-text-3">
          These totals describe separate activities. They can include different people. Deleting accounts, papers or sessions can change past counts. Downloads are anonymous daily totals and may be incomplete if counting was off.
        </p>
      </section>
    </div>
  );
}
