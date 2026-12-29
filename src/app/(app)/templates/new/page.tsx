import type { Metadata } from "next";
import { ProNote } from "@/components/app/pro-note";
import { hasPro } from "@/lib/credits";
import { requireTeacher } from "@/lib/session";
import { TemplateBuilder } from "./builder";
import { PageHead } from "@/components/app/page-head";

export const metadata: Metadata = { title: "Make a template" };

export default async function NewTemplate() {
  const { user, dept } = await requireTeacher();
  const pro = await hasPro(user.id, dept?.org.id);
  return (
    <>
      <PageHead back={{ href: "/templates", label: "Templates" }} title="Make your own template" lede="Choose fonts and colours once. Every paper and mark scheme uses them." />
      {pro ? <TemplateBuilder /> : <ProNote>Making your own template is part of every paid plan. Every built-in design is free.</ProNote>}
    </>
  );
}
