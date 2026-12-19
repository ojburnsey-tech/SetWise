import type { Metadata } from "next";
import { PageTitle } from "@/components/ui/panel";
import { requireTeacher } from "@/lib/session";
import { TemplateBuilder } from "./builder";

export const metadata: Metadata = { title: "Make a template" };

export default async function NewTemplate() {
  await requireTeacher();
  return (
    <>
      <PageTitle title="Make your own template" lede="Choose fonts and colours once. Every paper and mark scheme uses them." />
      <TemplateBuilder />
    </>
  );
}
