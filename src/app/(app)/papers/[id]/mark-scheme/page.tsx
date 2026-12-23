import { getSubject } from "@/lib/curriculum";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { getBranding, getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { notFound } from "next/navigation";
import { MarkSchemeTabs } from "./tabs";

export const metadata: Metadata = { title: "Mark scheme" };

export default async function MarkScheme({ params }: { params: Promise<{ id: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { paper: p, owner } = await getPaperFor(id, user.id, dept?.org.id);
  if (!p.content) notFound();
  const hidden = !owner && p.hideMarkSchemeUntil && p.hideMarkSchemeUntil > new Date();
  const branding = await getBranding(p.userId, p.organizationId);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 px-1">
        <div>
          <p className="m-0 text-sm font-semibold text-ink">Mark scheme</p>
          <h1 className="tracking-display m-0 mt-1 text-[32px] leading-[1.1] font-[680]">{p.title}</h1>
        </div>
        <div className="flex gap-2">
          <ButtonLink href={`/papers/${p.id}`} variant="outline">
            Back to paper
          </ButtonLink>
          <ButtonLink href={`/papers/${p.id}/download`}>Download</ButtonLink>
        </div>
      </div>
      {hidden ? (
        <p className="px-1 text-text-2">The teacher who made this paper is keeping the mark scheme back until their class has sat it.</p>
      ) : !p.content.questions.some((q) => q.markScheme.length) ? (
        <p className="px-1 text-text-2">This paper has no mark scheme.{p.originShareId ? " The teacher who sent it chose not to include one." : ""}</p>
      ) : (
        <MarkSchemeTabs content={{ ...p.content, title: p.title }} levelLabel={[p.request.level,getSubject(p.request.subject)?.name].filter(Boolean).join(" ")} branding={branding} />
      )}
    </>
  );
}
