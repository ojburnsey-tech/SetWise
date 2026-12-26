import type { Metadata } from "next";
import { requireTeacher } from "@/lib/session";
import { TemplateBuilder } from "./builder";
import { PageHead } from "@/components/app/page-head";

export const metadata: Metadata = { title: "Make a template" };

export default async function NewTemplate() {
  await requireTeacher();
  return (
    <>
      <PageHead back={{ href: "/templates", label: "Templates" }} title="Make your own template" lede="Choose fonts and colours once. Every paper and mark scheme uses them." />
      <TemplateBuilder />
    </>
  );
}
