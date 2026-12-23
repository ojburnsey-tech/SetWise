import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { PageTitle } from "@/components/ui/panel";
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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle title="Templates" lede="How your papers look when you print or download them." />
        <ButtonLink href="/templates/new" className="mb-6" variant="outline">
          Make your own
        </ButtonLink>
      </div>
      <TemplateGallery builtIn={BUILT_IN} mine={mine} current={profile.defaultTemplateId ?? "minimal"} />
    </>
  );
}
