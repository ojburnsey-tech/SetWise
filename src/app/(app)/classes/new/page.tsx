import type { Metadata } from "next";
import { Panel, PageTitle } from "@/components/ui/panel";
import { requireTeacher } from "@/lib/session";
import { ClassForm } from "../class-form";

export const metadata: Metadata = { title: "Add a class" };

export default async function NewClass() {
  await requireTeacher();
  return (
    <div className="max-w-3xl">
      <PageTitle title="Add a class" lede="A class is just a year group, a level and the topics you've taught. No pupil names, ever." />
      <Panel>
        <ClassForm />
      </Panel>
    </div>
  );
}
