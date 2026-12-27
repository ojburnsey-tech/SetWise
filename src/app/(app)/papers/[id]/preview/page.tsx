import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSubject } from "@/lib/curriculum";
import { getPaperFor, listTemplates } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { editorVersion } from "@/lib/studio/revise";
import { templateChoices } from "@/lib/studio/template-choices";
import { BUILT_IN } from "@/lib/templates";
import { Preview } from "./preview";

export const metadata: Metadata = { title: "Preview" };

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { paper: p, owner } = await getPaperFor(id, user.id, dept?.org.id);
  if (!p.content || p.status !== "ready") notFound();
  const held = !owner && p.hideMarkSchemeUntil && p.hideMarkSchemeUntil > new Date();
  const all = owner ? [...BUILT_IN, ...await listTemplates(user.id)].map((t) => ({ id: t.id, name: t.name, accent: t.accent })) : [];
  const chosen = all.some((t) => t.id === p.templateId) ? p.templateId! : "minimal";
  const subject = getSubject(p.request.subject)?.name ?? "";
  const first = templateChoices(all, subject, p.request.kind, chosen);
  return (
    <Preview
      paper={{ id: p.id, title: p.title, variant: p.variant, request: p.request }}
      subject={subject}
      designs={[...first, ...all.filter((t) => !first.includes(t))]}
      chosen={chosen}
      pages={owner ? {
        version: editorVersion(p),
        fit: p.content.fit === true,
        starts: p.content.questions.filter((q) => q.newPage).map((q) => q.number),
        questions: p.content.questions.map((q) => q.number).slice(p.content.caseStudies.length ? 0 : 1),
      } : null}
      hasScheme={!held && p.content.questions.some((q) => q.markScheme.length)}
    />
  );
}
