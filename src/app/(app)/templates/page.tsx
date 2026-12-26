import type { Metadata } from "next";
import { PageHead } from "@/components/app/page-head";
import { ButtonLink } from "@/components/ui/button";
import { listTemplates } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { BUILT_IN, normaliseTemplate } from "@/lib/templates";
import { TemplateGallery } from "./gallery";

export const metadata: Metadata = { title: "Templates" };

export default async function Templates() {
  const { user, profile } = await requireTeacher();
  const mine = (await listTemplates(user.id)).map(normaliseTemplate);
  return (
    <>
      <PageHead title="Templates" lede="How your papers look when you print or download them."
        actions={<ButtonLink href="/templates/new" variant="outline">Make your own</ButtonLink>} />
      <TemplateGallery builtIn={BUILT_IN} mine={mine} current={profile.defaultTemplateId ?? "minimal"} />
    </>
  );
}
