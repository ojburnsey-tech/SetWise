import { getSubject } from "@/lib/curriculum";
import type { Metadata } from "next";
import { PaperScreen } from "@/components/papers/paper-screen";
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
    <PaperScreen paper={p} width="max-w-[860px]" title="Mark scheme" bar={<ButtonLink href={`/papers/${p.id}/download`} className="h-10! px-4! text-sm!">Download</ButtonLink>}>
      {hidden ? (
        <p className="px-1 text-text-2">The teacher who made this paper is keeping the mark scheme back until their class has sat it.</p>
      ) : !p.content.questions.some((q) => q.markScheme.length) ? (
        <p className="px-1 text-text-2">This paper has no mark scheme.{p.originShareId ? " The teacher who sent it chose not to include one." : ""}</p>
      ) : (
        <MarkSchemeTabs content={{ ...p.content, title: p.title }} levelLabel={[p.request.level,getSubject(p.request.subject)?.name].filter(Boolean).join(" ")} branding={branding} />
      )}
    </PaperScreen>
  );
}
