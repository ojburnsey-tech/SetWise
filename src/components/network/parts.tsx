import Link from "next/link";
import { MarkSchemeTabs } from "@/app/(app)/papers/[id]/mark-scheme/tabs";
import { CaseStudies, PaperHeader, QuestionView } from "@/components/papers/paper-view";
import { getSubject } from "@/lib/curriculum";
import { payloadContent, type Card, type SharedPayload } from "@/lib/network/types";
import { subjectLevelLabel } from "@/lib/subject-options";

export function payloadLabel(payload: SharedPayload) {
  const { level, subject } = payload.kind === "paper" ? payload.request : payload.snapshot;
  return [level, getSubject(subject)?.name].filter(Boolean).join(" ");
}

export function PaperPreview({ payload, title }: { payload: SharedPayload; title: string }) {
  const content = { ...payloadContent(payload), title };
  return (
    <article className="paper-sheet px-6 py-8 text-[15px] leading-[1.55] break-words sm:px-12 sm:py-11">
      {payload.kind === "paper" ? <PaperHeader c={content} levelLabel={payloadLabel(payload)} /> : <p className="m-0 mb-4 font-bold">{payloadLabel(payload)} · {content.unitLabel}</p>}
      {content.instructions.length ? <ul className="m-0 mb-4 pl-5">{content.instructions.map((line, i) => <li key={i}>{line}</li>)}</ul> : null}
      <CaseStudies c={content} />
      {content.questions.map((q) => <div key={q.number} className="mt-5"><QuestionView q={q} lines={false} /></div>)}
    </article>
  );
}

export function SchemePreview({ payload, title }: { payload: SharedPayload; title: string }) {
  return <MarkSchemeTabs content={{ ...payloadContent(payload), title }} levelLabel={payloadLabel(payload)} branding={null} />;
}

export function About({ card }: { card: Omit<Card, "id" | "name"> }) {
  const line = [card.role, card.school, card.area].filter(Boolean).join(" · ");
  return (
    <>
      {line ? <span className="block text-sm text-text-2">{line}</span> : null}
      {card.subjects.length ? <span className="block text-sm text-text-3">{card.subjects.map(subjectLevelLabel).join(", ")}</span> : null}
    </>
  );
}

export function Unchecked() {
  return <p className="m-0 text-sm text-text-3">SetAndMark hasn&apos;t checked this person&apos;s job or school.</p>;
}

export function Back({ href = "/teachers", children = "Back to teachers" }: { href?: string; children?: React.ReactNode }) {
  return <Link href={href} className="mb-4 inline-block font-semibold underline underline-offset-4">{children}</Link>;
}
