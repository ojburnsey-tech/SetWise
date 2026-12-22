import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { PageTitle, Panel, Meter } from "@/components/ui/panel";
import { unitsForLevel } from "@/lib/curriculum";
import { getClass, papersForClass } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { coverage } from "@/lib/studio/coverage";

export const metadata = { title: "Topic coverage" };

const day = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", day: "numeric", month: "short", year: "numeric" });

export default async function TopicCoverage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireTeacher();
  const { id } = await params;
  const group = await getClass(id, user.id);
  const units = unitsForLevel(group.subject, group.level);
  const report = coverage(group, await papersForClass(id, user.id));
  return (
    <>
      <Link href={"/classes/" + id} className="mb-4 inline-block font-semibold underline underline-offset-4">Back to {group.name}</Link>
      <PageTitle title={"Topic coverage for " + group.name} lede="Based on finished papers for this class. A paper shows what you set. It can’t tell you what pupils completed or understood." />
      <div className="grid items-start gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <Panel as="aside" className="space-y-4">
          <h2 className="text-xl font-semibold">What to test next</h2>
          <p className="text-text-3">Start with topics missing from the papers, then revisit the oldest. Check that you’ve taught a topic before choosing it.</p>
          <ul className="divide-y divide-line">
            {report.suggestions.map(r => (
              <li key={r.unit + r.topic} className="space-y-1 py-4">
                <p className="font-semibold">{r.topic}</p>
                <p className="pb-2 text-sm text-text-3">{r.unit} · {r.last ? "Last set " + day.format(r.last.createdAt) : "No paper yet"}</p>
                {!group.archivedAt && <ButtonLink variant="outline" href={"/papers/new?" + new URLSearchParams({ class: id, unit: r.unit, topic: r.topic })} aria-label={"Use " + r.topic}>Use this topic</ButtonLink>}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel className="min-w-0 space-y-4">
          <h2 className="text-xl font-semibold">{report.tested} of {report.rows.length} topics in {report.papers} {report.papers === 1 ? "paper" : "papers"}</h2>
          <Meter label="Topics on finished papers" value={report.tested} max={report.rows.length} />
          <p className="text-sm text-text-3">Each paper counts once per topic. Marks include every part. Older papers may only have a topic for the whole question.</p>
          {report.untagged > 0 && <Notice>{report.untagged} {report.untagged === 1 ? "part has" : "parts have"} no matching topic or mark value. These parts are excluded.</Notice>}
          {units.map(unit => (
            <section key={unit.code}>
              <h3 className="mb-2 text-lg font-semibold text-ink">{unit.code} · {unit.name}</h3>
              <ul>
                {report.rows.filter(r => r.unit === unit.code).map(row => (
                  <li key={row.topic} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line py-3">
                    <span className="max-w-lg font-medium">{row.topic}</span>
                    {row.last ? <span className="text-sm text-text-2 tabular-nums">
                      {row.appearances} {row.appearances === 1 ? "paper" : "papers"} · {row.marks} {row.marks === 1 ? "mark" : "marks"} ·{" "}
                      <Link href={"/papers/" + row.last.id} aria-label={"Open " + row.last.title + " for " + row.topic}>{day.format(row.last.createdAt)}</Link>
                    </span> : <span className="text-sm text-text-3">No paper yet</span>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </Panel>
      </div>
    </>
  );
}
