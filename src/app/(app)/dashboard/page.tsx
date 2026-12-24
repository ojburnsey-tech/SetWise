import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Meter, Panel, Pill } from "@/components/ui/panel";
import { PaperRow } from "@/components/app/paper-row";
import { allTopics } from "@/lib/curriculum";
import { pageUsage } from "@/lib/credits";
import { listClasses, recentPapers } from "@/lib/queries";
import { displayName, requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Your classes" };

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/London" }).format(new Date()));
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function time(d: Date) {
  return d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", timeZone: "Europe/London" });
}

export default async function Dashboard() {
  const { user, profile, dept } = await requireTeacher();
  const [classes, papers, usage] = await Promise.all([listClasses(user.id), recentPapers(user.id, 5), pageUsage(user.id, dept?.org.id)]);
  const name = displayName(profile, user.name || "there");
  const month = new Date().getUTCMonth();
  const yearPrompt = (month === 7 || month === 8) && classes.length > 0;
  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 px-1">
        <div>
          <h1 className="tracking-display m-0 text-[34px] leading-[1.1] font-[680] sm:text-[38px]">
            {greeting()}, {name}
          </h1>
          <p className="m-0 mt-1.5 text-[17px] text-text-3">
            {classes.length ? `You have ${classes.length} class${classes.length === 1 ? "" : "es"}. What are they being tested on next?` : "Add your first class so Setwise knows what they've covered."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/library/starter" variant="outline" size="lg">10-minute quiz</ButtonLink>
          <ButtonLink href="/papers/new" size="lg">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Create a paper
          </ButtonLink>
        </div>
      </div>

      {yearPrompt ? (
        <Panel className="mb-5 flex flex-wrap items-center gap-3 py-4">
          <span className="flex-1">A new school year is starting. Move classes up a year and archive the ones that have left.</span>
          <ButtonLink href="/classes/new-year" variant="quiet" size="sm">
            Set up the new year
          </ButtonLink>
        </Panel>
      ) : null}

      <div className="mb-3 flex items-baseline justify-between px-1">
        <h2 className="m-0 text-[19px] font-[650]">Your classes</h2>
        <Link href="/classes/new" className="text-sm font-semibold">
          Add a class
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {classes.map((c) => {
          const total = allTopics(c.subject, c.level).length;
          return (
            <Panel key={c.id} as="article" className="flex flex-col gap-2.5 p-5">
              <div className="flex items-center justify-between gap-2">
                <Link href={`/classes/${c.id}`} className="truncate text-[18px] font-[650] text-text no-underline">
                  {c.name}
                </Link>
                <Pill>
                  {c.level} · {c.board}
                </Pill>
              </div>
              <p className="m-0 text-[13px] text-text-3">{[c.pupils ? `${c.pupils} pupils` : null, c.yearGroup].filter(Boolean).join(" · ") || "No details yet"}</p>
              <div className="flex justify-between text-[13px]">
                <span className="text-text-2">Topics covered</span>
                <span className="font-semibold">
                  {c.topicsCovered.length} of {total}
                </span>
              </div>
              <Meter value={c.topicsCovered.length} max={total} label={`${c.name} topics covered`} />
              <p className="m-0 min-h-5 text-[13px] text-text-2">{c.nextAssessment ?? ""}</p>
              <ButtonLink href={`/papers/new?class=${c.id}`} variant="outline" size="sm" className="mt-auto">
                Create for {c.name.split(" ")[0]}
              </ButtonLink>
            </Panel>
          );
        })}
        <Link
          href="/classes/new"
          className="flex min-h-52 flex-col items-center justify-center gap-2 rounded-[24px] border-2 border-dashed border-[rgb(21_23_28/0.14)] p-5 text-center text-text no-underline hover:bg-white/50"
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <circle cx="14" cy="14" r="12" stroke="#4A5160" strokeWidth="1.6" />
            <path d="M14 8.5v11M8.5 14h11" stroke="#4A5160" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span className="font-semibold">Add a class</span>
          <span className="max-w-[24ch] text-[13px] text-text-3">Tell us what they've covered and we'll only test that.</span>
        </Link>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_340px]">
        <Panel>
          <div className="mb-1 flex items-baseline justify-between">
            <h2 className="m-0 text-[19px] font-[650]">Recent papers</h2>
            <Link href="/library" className="text-sm font-semibold">
              Library
            </Link>
          </div>
          {papers.length ? (
            <ul className="m-0 list-none p-0">
              {papers.map((p) => (
                <PaperRow key={p.id} p={p} />
              ))}
            </ul>
          ) : (
            <p className="m-0 mt-2 text-text-2">Papers you make show up here. Your first one takes about two minutes.</p>
          )}
        </Panel>
        <Panel>
          <h2 className="m-0 mb-3 text-[19px] font-[650]">Your credits</h2>
          {usage.department ? (
            <>
              <div className="flex justify-between text-sm">
                <span>Your share this term</span>
                <span className="font-semibold">
                  {usage.department.mine} of {usage.department.myLimit} used
                </span>
              </div>
              <div className="mt-1.5">
                <Meter value={usage.department.mine} max={usage.department.myLimit} label="Your department credits used" />
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between text-sm">
                <span>This week</span>
                <span className="font-semibold">
                  {usage.weekly.used} of {usage.weekly.limit} used
                </span>
              </div>
              <div className="mt-1.5">
                <Meter value={usage.weekly.used} max={usage.weekly.limit} label="Weekly credits used" />
              </div>
              <p className="m-0 mt-1 text-[13px] text-text-3">Resets on Monday</p>
            </>
          )}
          <div className="mt-4 flex justify-between text-sm">
            <span>Last 5 hours</span>
            <span className="font-semibold">
              {usage.window.used} of {usage.window.limit} used
            </span>
          </div>
          <div className="mt-1.5">
            <Meter value={usage.window.used} max={usage.window.limit} label="5-hour credits used" />
          </div>
          {usage.window.used > 0 ? <p className="m-0 mt-1 text-[13px] text-text-3">Frees up from {time(usage.window.resetsAt)}</p> : null}
          <p className="m-0 mt-4 text-[13px] text-text-2">A class test uses 2 credits and a full booklet uses 6. Opening, editing and downloading is free.</p>
          <Link href="/plans" className="mt-3 inline-block text-sm font-semibold">
            Plans and credits
          </Link>
        </Panel>
      </div>
    </>
  );
}
