import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/app/page-head";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { creditHistory, type CreditLine } from "@/lib/credit-history";
import { nextAllowance, pageUsage, weekStart } from "@/lib/credits";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Credit history" };

const credits = (n: number) => `${n} ${n === 1 ? "credit" : "credits"}`;
const day = (date: Date, options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) => date.toLocaleDateString("en-GB", { ...options, timeZone: "Europe/London" });

function Amount({ line }: { line: CreditLine }) {
  if (line.outcome === "returned") return <span className="grid justify-items-end"><s className="text-text-3">{credits(line.credits)}</s><span className="rounded-full bg-ok-bg px-2 py-0.5 text-[13px] font-semibold text-ok-ink">Returned</span></span>;
  if (line.outcome === "free") return <span className="font-semibold text-ok-ink">Free</span>;
  return <span className="grid justify-items-end font-semibold">{credits(line.credits)}{line.outcome === "working" ? <span className="text-[13px] font-normal text-text-3">In progress</span> : null}</span>;
}

export default async function Credits({ searchParams }: { searchParams: Promise<{ before?: string }> }) {
  const { user, dept } = await requireTeacher();
  const { before } = await searchParams;
  const [{ lines, next }, usage] = await Promise.all([creditHistory(user.id, before), pageUsage(user.id, dept?.org.id)]);
  const weeks = [...new Set(lines.map((line) => line.week))].map((week) => [week, lines.filter((line) => line.week === week)] as const);
  const thisWeek = weekStart().toISOString();
  return (
    <div className="mx-auto max-w-[760px]">
      <PageHead title="Credit history" back={{ href: "/plans", label: "Plans and credits" }}
        lede={`You have ${credits(usage.remaining)} left. More arrive on ${day(nextAllowance(usage), { weekday: "long", day: "numeric", month: "long" })}.`} />
      {weeks.map(([week, items]) => (
        <section key={week} aria-labelledby={`week-${week}`} className="mb-6">
          <h2 id={`week-${week}`} className="m-0 mb-2 px-1 text-[15px] font-[650]">{week === thisWeek ? "This week" : `Week of ${day(new Date(week), { day: "numeric", month: "long", year: "numeric" })}`}</h2>
          <Panel className="p-0!">
            <ul className="m-0 list-none p-0">
              {items.map((line) => (
                <li key={line.id} className="flex items-start justify-between gap-4 border-line px-5 py-3.5 not-first:border-t">
                  <div className="min-w-0">
                    <p className="m-0 font-semibold">{line.action}</p>
                    {line.paper ? <p className="m-0 truncate text-sm">{line.paper.href ? <Link href={line.paper.href}>{line.paper.title}</Link> : <span className="text-text-2">{line.paper.title}</span>}</p> : null}
                    <p className="m-0 text-[13px] text-text-3">
                      <time dateTime={line.at.toISOString()}>{day(line.at)}, {line.at.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", timeZone: "Europe/London" })}</time>
                      {line.school ? ". From your school’s credits" : ""}{line.why ? `. ${line.why}, so your credits came back.` : ""}
                    </p>
                  </div>
                  <div className="shrink-0 text-right"><Amount line={line} /></div>
                </li>
              ))}
            </ul>
          </Panel>
        </section>
      ))}
      {!lines.length ? <Panel><p className="m-0 text-text-2">{before ? "That’s everything." : "Nothing yet. When you make a paper or remake a question, it shows up here."}</p></Panel> : null}
      <div className="flex gap-2">
        {before ? <ButtonLink href="/plans/credits" variant="ghost">Back to the latest</ButtonLink> : null}
        {next ? <ButtonLink href={`/plans/credits?before=${encodeURIComponent(next)}`} variant="outline">Show earlier</ButtonLink> : null}
      </div>
    </div>
  );
}
