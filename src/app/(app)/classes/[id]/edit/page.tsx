import type { Metadata } from "next";
import { Panel, PageTitle } from "@/components/ui/panel";
import { getClass } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { ClassForm } from "../../class-form";

export const metadata: Metadata = { title: "Edit class" };

export default async function EditClass({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await requireTeacher();
  const c = await getClass(id, user.id);
  return (
    <div className="max-w-3xl">
      <PageTitle title={`Edit ${c.name}`} />
      <Panel>
        <ClassForm
          initial={{ id: c.id, name: c.name, subjectLevel: `${c.subject}:${c.level}`, yearGroup: c.yearGroup, pupils: c.pupils, topics: c.topicsCovered, nextAssessment: c.nextAssessment }}
        />
      </Panel>
    </div>
  );
}
