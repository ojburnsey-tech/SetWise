import type { Metadata } from "next";
import { archiveClass } from "@/app/actions/classes";
import { Button, ButtonLink } from "@/components/ui/button";
import { Meter, Panel, Pill } from "@/components/ui/panel";
import { PaperRow } from "@/components/app/paper-row";
import { allTopics, getSubject, unitsForLevel } from "@/lib/curriculum";
import { unitTitle } from "@/lib/curriculum/levels";
import { getClass, papersForClass } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { TopicToggle } from "./topic-toggle";

export const metadata: Metadata = { title: "Class" };

export default async function ClassPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireTeacher();
  const { id } = await params;
  const c = await getClass(id, user.id);
  const papers = await papersForClass(c.id, user.id);
  const units = unitsForLevel(c.subject, c.level);
  const total = allTopics(c.subject, c.level).length;
  const archive = archiveClass.bind(null, c.id);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 px-1">
        <div>
          <p className="m-0 text-sm font-semibold text-ink">
            {c.board} {getSubject(c.subject)?.name} · {c.level}
          </p>
          <h1 className="tracking-display m-0 mt-1 text-[38px] leading-[1.1] font-[680]">{c.name}</h1>
          <p className="m-0 mt-1.5 text-[17px] text-text-3">{[c.yearGroup, c.pupils ? `${c.pupils} pupils` : null, c.nextAssessment].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="flex gap-2">
          <ButtonLink href={`/classes/${c.id}/edit`} variant="outline">
            Edit class
          </ButtonLink>
          <ButtonLink href={`/papers/new?class=${c.id}`}>Create for {c.name.split(" ")[0]}</ButtonLink>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <Panel>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="m-0 text-[19px] font-[650]">Topics taught</h2>
            <span className="text-sm font-semibold">
              {c.topicsCovered.length} of {total}
            </span>
          </div>
          <Meter value={c.topicsCovered.length} max={total} label="Topics taught" />
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {units.map((u) => (
              <details key={u.code} open={units.length <= 4 || u.topics.some((t) => c.topicsCovered.includes(t))}>
                <summary className="mb-2 cursor-pointer text-[13px] font-semibold text-ink">{unitTitle(u)}</summary>
                <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                  {u.topics.map((t) => (
                    <li key={t}>
                      <TopicToggle classId={c.id} topic={t} on={c.topicsCovered.includes(t)} />
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </Panel>
        <div className="flex flex-col gap-4">
          <Panel>
            <h2 className="m-0 mb-2 text-[19px] font-[650]">Papers for this class</h2>
            <ButtonLink href={"/classes/" + c.id + "/coverage"} variant="outline" className="mb-3">Topic coverage</ButtonLink>
            {papers.length ? (
              <ul className="m-0 list-none p-0">
                {papers.map((p) => (
                  <PaperRow key={p.id} p={p} />
                ))}
              </ul>
            ) : (
              <p className="m-0 text-text-2">Nothing yet. Make their first class test.</p>
            )}
          </Panel>
          <Panel className="flex flex-col gap-2">
            <h2 className="m-0 text-[17px] font-[650]">Finished with this class?</h2>
            <p className="m-0 text-sm text-text-2">Archiving hides it from your dashboard. Its papers stay in your library.</p>
            <form action={archive}>
              <Button type="submit" variant="ghost" size="sm">
                Archive {c.name}
              </Button>
            </form>
          </Panel>
          <p className="m-0 px-1 text-sm text-text-3">
            <Pill tone="grey">Tip</Pill> Tick topics as you teach them and new papers will keep up.
          </p>
        </div>
      </div>
    </>
  );
}
