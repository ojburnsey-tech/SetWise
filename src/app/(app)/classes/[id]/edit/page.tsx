import type { Metadata } from "next";
import { PageHead } from "@/components/app/page-head";
import { Panel } from "@/components/ui/panel";
import { subjectsLite } from "@/lib/curriculum/lite";
import { getClass } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { ClassForm } from "../../class-form";

export const metadata: Metadata = { title: "Edit class" };

export default async function EditClass({ params }: { params: Promise<{ id: string }> }) {
  const { user, profile } = await requireTeacher();
  const { id } = await params;
  const c = await getClass(id, user.id);
  return (
    <div className="max-w-3xl">
      <PageHead back={{ href: `/classes/${c.id}`, label: c.name }} title={`Edit ${c.name}`} />
      <Panel>
        <ClassForm
          subjects={subjectsLite()}
          mine={profile.subjects}
          initial={{ id: c.id, name: c.name, subjectLevel: `${c.subject}:${c.level}`, yearGroup: c.yearGroup, pupils: c.pupils, topics: c.topicsCovered, nextAssessment: c.nextAssessment }}
        />
      </Panel>
    </div>
  );
}
