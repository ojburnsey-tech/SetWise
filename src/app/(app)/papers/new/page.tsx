import type { Metadata } from "next";
import { Panel, PageTitle } from "@/components/ui/panel";
import { getUsage } from "@/lib/credits";
import { SUBJECTS } from "@/lib/curriculum";
import { listClasses, listTemplates } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { CreateForm } from "./create-form";

export const metadata: Metadata = { title: "Create a paper" };
export const maxDuration = 300;

export default async function NewPaper({ searchParams }: { searchParams: Promise<{ class?: string; welcome?: string }> }) {
  const { user, profile, dept } = await requireTeacher();
  const sp = await searchParams;
  const [classes, templates, usage] = await Promise.all([listClasses(user.id), listTemplates(user.id), getUsage(user.id, dept?.org.id)]);
  const welcome = sp.welcome === "1";
  const preferred = profile.subjects.find((s) => s.includes(":")) ?? "ccea-business:A2";
  return (
    <div className="max-w-4xl">
      <PageTitle
        kicker={welcome ? "Step 2 of 2" : undefined}
        title={welcome ? "Make your first paper" : "Create a paper"}
        lede={welcome ? "Try a short quiz. It takes about a minute, and you'll see each step as it's written." : "Three choices: who it's for, what it covers and how long."}
      />
      <Panel>
        <CreateForm
          requestId={crypto.randomUUID()}
          classes={classes.map((c) => ({ id: c.id, name: c.name, subjectLevel: `${c.subject}:${c.level}`, topics: c.topicsCovered }))}
          templates={[{ id: "minimal", name: "Minimal" }, ...templates.map((t) => ({ id: t.id, name: t.name }))]}
          subjects={SUBJECTS.filter((s) => s.available).map((s) => ({ id: s.id, board: s.board, name: s.name, units: s.units.map((u) => ({ code: u.code, name: u.name, level: u.level, topics: u.topics, examMarks: u.examMarks, examMinutes: u.examMinutes })) }))}
          initialClass={sp.class}
          defaultSubjectLevel={preferred}
          welcome={welcome}
          remaining={usage.remaining}
          defaultTemplate={profile.defaultTemplateId ?? "minimal"}
        />
      </Panel>
    </div>
  );
}
