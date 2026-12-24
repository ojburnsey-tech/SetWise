import type { Metadata } from "next";
import { Panel, PageTitle } from "@/components/ui/panel";
import { pageUsage } from "@/lib/credits";
import { subjectsLite } from "@/lib/curriculum/lite";
import { listClasses, listTemplates } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { subjectLevelOptions } from "@/lib/subject-options";
import { BUILT_IN } from "@/lib/templates";
import { CreateForm } from "./create-form";

export const metadata: Metadata = { title: "Create a paper" };
export const maxDuration = 300;

export default async function NewPaper({ searchParams }: { searchParams: Promise<{ class?: string; welcome?: string; unit?: string; topic?: string }> }) {
  const { user, profile, dept } = await requireTeacher();
  const sp = await searchParams;
  const [classes, templates, usage] = await Promise.all([listClasses(user.id), listTemplates(user.id), pageUsage(user.id, dept?.org.id)]);
  const welcome = sp.welcome === "1";
  const options = subjectLevelOptions();
  const preferred = (welcome ? profile.subjects.find(value => options.some(o => o.value === value)) : options.find(o => profile.subjects.includes(o.value))?.value) ?? "ccea-business:A2";
  return (
    <div className="max-w-4xl">
      <PageTitle
        kicker={welcome ? "Step 2 of 2" : undefined}
        title={welcome ? "Make your first paper" : "Create a paper"}
        lede={welcome ? "Start with this suggestion or change it. You’ll get a paper and a mark scheme to check." : "Three choices: who it's for, what it covers and how long."}
      />
      <Panel>
        <CreateForm
          requestId={crypto.randomUUID()}
          classes={classes.map((c) => ({ id: c.id, name: c.name, subjectLevel: `${c.subject}:${c.level}`, topics: c.topicsCovered }))}
          templates={[...BUILT_IN, ...templates].map((t) => ({ id: t.id, name: t.name }))}
          subjects={subjectsLite()}
          mine={profile.subjects}
          initialClass={sp.class}
          suggestedUnit={sp.unit}
          suggestedTopic={sp.topic}
          defaultSubjectLevel={preferred}
          welcome={welcome}
          remaining={usage.remaining}
          defaultTemplate={profile.defaultTemplateId ?? "minimal"}
        />
      </Panel>
    </div>
  );
}
