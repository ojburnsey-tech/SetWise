import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { restoreVersion } from "@/app/actions/papers";
import { Button, ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { Notice } from "@/components/ui/field";
import { RedPen } from "@/components/papers/red-pen";
import { editorVersion } from "@/lib/studio/revise";
import { CaseStudies, QuestionView } from "@/components/papers/paper-view";
import { db } from "@/lib/db";
import { paperVersion } from "@/lib/db/app-schema";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Version history" };

export default async function History({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ v?: string; stale?: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { v, stale } = await searchParams;
  const { paper: p, owner } = await getPaperFor(id, user.id, dept?.org.id);
  if (!owner) notFound();
  const versions = await db.select().from(paperVersion).where(eq(paperVersion.paperId, id)).orderBy(desc(paperVersion.createdAt));
  const current = versions.find((x) => x.id === v) ?? versions[0];
  const isLatest = current?.id === versions[0]?.id;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 px-1">
        <div>
          <p className="m-0 text-sm font-semibold text-ink">Version history</p>
          <h1 className="tracking-display m-0 mt-1 text-[32px] leading-[1.1] font-[680]">{p.title}</h1>
        </div>
        <ButtonLink href={`/papers/${id}`} variant="outline">
          Back to paper
        </ButtonLink>
      </div>
      {stale && <Notice>We couldn’t restore that version. Check the latest changes before trying again.</Notice>}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <article className="paper-sheet min-w-0 [overflow-wrap:anywhere] px-6 py-8 text-[15px] leading-[1.55] sm:px-12">
          {current ? (
            <>
              <p className="m-0 text-[13px]">
                Time: {current.content.minutes} minutes · Total marks: {current.content.totalMarks}
              </p>
              <div className="my-4 h-0.5 bg-[#111]" />
              <CaseStudies c={current.content} />
              <div className="flex flex-col gap-5">
                {current.content.questions.map((q) => (
                  <section key={q.number}>
                    <QuestionView q={q} lines={false} answer={part => (
                      <>
                        <p className="text-sm text-text-2">{part.answerLines} answer {part.answerLines === 1 ? "line" : "lines"}</p>
                        <RedPen point={q.markScheme.find(m => m.label === part.label)} wait={0}>{null}</RedPen>
                      </>
                    )} />
                    {q.modelAnswer && <p className="whitespace-pre-line"><b>Model answer</b>{"\n"}{q.modelAnswer}</p>}
                  </section>
                ))}
              </div>
            </>
          ) : (
            <p>No versions yet.</p>
          )}
        </article>
        <Panel as="aside" aria-label="Versions" className="flex min-w-0 flex-col gap-1 p-4 max-lg:row-start-1">
          <ul className="m-0 flex max-h-[36dvh] list-none flex-col gap-1 overflow-y-auto p-0 lg:max-h-[60dvh]">
            {versions.map((x, i) => {
              const on = x.id === current?.id;
              return (
                <li key={x.id}>
                  <a
                    href={`/papers/${id}/history?v=${x.id}`}
                    aria-current={on ? "true" : undefined}
                    className={`flex flex-col rounded-[14px] px-3.5 py-2.5 no-underline ${on ? "bg-ink text-white" : "text-text hover:bg-ink-soft"}`}
                  >
                    <span className="font-semibold">
                      {i === 0 ? "Current · " : ""}
                      {x.label}
                    </span>
                    <span className={`text-[13px] ${on ? "text-white/80" : "text-text-3"}`}>
                      {x.createdAt.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                      {x.byUser ? " · you" : ""}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 border-t border-line pt-4">
            {current && !isLatest ? (
              <form action={restoreVersion.bind(null, id, current.id, editorVersion(p))} className="flex flex-col gap-2">
                <Button type="submit" size="lg">
                  Go back to this version
                </Button>
                <p className="m-0 text-center text-[13px] text-text-3">The current version is kept, so you can switch back. Free.</p>
              </form>
            ) : (
              <p className="m-0 text-center text-sm text-text-2">You're looking at the current version.</p>
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
