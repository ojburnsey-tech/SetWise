import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/app/page-head";
import { Notice } from "@/components/ui/field";
import { hasPro, pageUsage } from "@/lib/credits";
import { subjectsLite } from "@/lib/curriculum/lite";
import { hasPapers, listClasses, listTemplates } from "@/lib/queries";
import { PAUSED_MESSAGE, writerPaused } from "@/lib/ops/writer-switch";
import { requireTeacher } from "@/lib/session";
import { recentChoices, repeatChoices } from "@/lib/studio/recent-choices";
import { subjectLevelOptions } from "@/lib/subject-options";
import { BUILT_IN } from "@/lib/templates";
import { CreateForm } from "./create-form";
import { Guide } from "./guide";

export const metadata: Metadata = { title: "Create a paper" };
export const maxDuration = 300;

const GUIDE_DESIGNS = ["minimal", "datum", "copybook", "highlighter", "broadsheet", "tartan"];

export default async function NewPaper({ searchParams }: { searchParams: Promise<{ class?: string; welcome?: string; like?: string; unit?: string; topic?: string | string[]; subject?: string; kind?: string; steps?: string }> }) {
  const { user, profile, dept } = await requireTeacher();
  const sp = await searchParams;
  const [classes, templates, usage, pro, made, paused, recent, repeat] = await Promise.all([
    listClasses(user.id), listTemplates(user.id), pageUsage(user.id, dept?.org.id), hasPro(user.id, dept?.org.id), hasPapers(user.id), writerPaused(),
    recentChoices(user.id), repeatChoices(sp.like, user.id, dept?.org.id),
  ]);
  const preferred = subjectLevelOptions().find((o) => profile.subjects.includes(o.value))?.value ?? "ccea-business:A2";
  if (sp.welcome === "1" && !made && !repeat) {
    return (
      <Guide
        requestId={crypto.randomUUID()}
        subjects={subjectsLite()}
        mine={profile.subjects}
        defaultSubjectLevel={preferred}
        designs={BUILT_IN.filter((t) => GUIDE_DESIGNS.includes(t.id)).map((t) => ({ id: t.id, name: t.name }))}
        remaining={usage.remaining}
        pro={pro}
      />
    );
  }
  const lastSubject = Object.keys(recent).find(key => key.includes(":") && profile.subjects.includes(key));
  return (
    <div className="min-w-0">
      <PageHead title="Create a paper" />
      {paused ? <div className="mb-4"><Notice>{PAUSED_MESSAGE}</Notice></div> : null}
      {made || repeat ? null : (
        <p className="m-0 -mt-3 mb-5 px-1">
          <Link href="/papers/new?welcome=1">Show me step by step</Link>
        </p>
      )}
      <CreateForm
        key={[sp.like, sp.class, sp.unit, sp.topic, sp.subject, sp.kind, sp.steps].join("|")}
        repeat={repeat}
        requestId={crypto.randomUUID()}
        classes={classes.map((c) => ({ id: c.id, name: c.name, subjectLevel: `${c.subject}:${c.level}`, topics: c.topicsCovered }))}
        templates={[...BUILT_IN, ...templates].map((t) => ({ id: t.id, name: t.name, accent: t.accent }))}
        subjects={subjectsLite()}
        mine={profile.subjects}
        initialClass={sp.class}
        suggestedSubject={sp.subject}
        suggestedUnit={sp.unit}
        suggestedTopics={[sp.topic ?? []].flat()}
        suggestedKind={sp.kind}
        suggestedSteps={sp.steps === "1"}
        defaultSubjectLevel={lastSubject ?? preferred}
        recent={recent}
        welcome={!made}
        remaining={usage.remaining}
        pro={pro}
        defaultTemplate={profile.defaultTemplateId ?? "minimal"}
      />
    </div>
  );
}
