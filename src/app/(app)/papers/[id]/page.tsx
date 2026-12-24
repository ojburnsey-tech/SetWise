import { getSubject } from "@/lib/curriculum";
import { unitCode } from "@/lib/curriculum/levels";
import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Panel, Pill } from "@/components/ui/panel";
import { GenerationProgress } from "@/components/papers/progress";
import { Review } from "@/components/papers/review";
import { getBranding, getPaperFor } from "@/lib/queries";
import { KIND_LABEL } from "@/lib/papers/types";
import { requireTeacher } from "@/lib/session";

export const maxDuration = 300;
export const metadata: Metadata = { title: "Paper" };

export default async function PaperPage({ params }: { params: Promise<{ id: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { paper: p, owner } = await getPaperFor(id, user.id, dept?.org.id);
  const r = p.request;
  const levelLabel = [r.level, getSubject(r.subject)?.name].filter(Boolean).join(" ");

  if (p.status === "queued" || p.status === "generating") {
    return <GenerationProgress id={p.id} title={p.title} levelLabel={levelLabel} initial={{ status: p.status, progress: p.progress ?? null, draft: p.progress?.draft, error: p.error }} />;
  }

  if (p.status === "failed" || !p.content) {
    return (
      <Panel className="mx-auto flex max-w-[560px] flex-col gap-3 p-8">
        <p className="m-0 text-[13px] font-semibold text-text-3">Didn't finish</p>
        <h1 className="m-0 text-[26px] font-[680] tracking-[-0.025em]">This paper couldn't be written</h1>
        <p className="m-0 text-text-2">{p.error ?? "Something went wrong. Your credits have been returned."}</p>
        <div className="flex gap-2">
          <ButtonLink href={`/papers/new${p.classId ? `?class=${p.classId}` : ""}`}>Try again</ButtonLink>
          <ButtonLink href="/dashboard" variant="ghost">
            Back to classes
          </ButtonLink>
        </div>
      </Panel>
    );
  }

  const branding = await getBranding(p.userId, p.organizationId);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 px-1">
        <div className="min-w-0">
          <p className="m-0 text-sm font-semibold text-ink">
            {[r.className, KIND_LABEL[r.kind], unitCode(r.unit)].filter(Boolean).join(" · ")}
          </p>
          <h1 className="tracking-display m-0 mt-1 text-[32px] leading-[1.1] font-[680]">
            {p.title} {p.variant !== "A" ? <Pill>Version {p.variant}</Pill> : null}
          </h1>
          <p className="m-0 mt-1.5 text-text-3">
            {p.content.totalMarks} marks · {p.content.minutes} minutes · {p.content.questions.length} questions
          </p>
        </div>
        <nav aria-label="Paper actions" className="flex flex-wrap gap-2">
          {owner ? <ButtonLink variant="outline" href={"/papers/" + p.id + "/tools"}>Paper tools</ButtonLink> : null}
          <ButtonLink href={`/papers/${p.id}/mark-scheme`} variant="outline">
            Mark scheme
          </ButtonLink>
          {owner ? (
            <ButtonLink href={`/papers/${p.id}/share`} variant="outline">
              Share
            </ButtonLink>
          ) : null}
          <ButtonLink href={`/papers/${p.id}/download`}>Download</ButtonLink>
        </nav>
      </div>
      {p.demo ? (
        <div className="mb-5">
          <Notice>This is a sample paper made in demo mode, because no Anthropic API key is set yet. Add a real key to have Claude write papers.</Notice>
        </div>
      ) : null}
      <Review id={p.id} content={{ ...p.content, title: p.title }} levelLabel={levelLabel} branding={branding} canEdit={owner} />
      {owner ? (
        <div className="mt-6 flex flex-wrap gap-4 px-1 text-sm">
          <Link href={`/papers/${p.id}/history`}>Version history</Link>
          <Link href={`/papers/${p.id}/version-b`}>Make a Version B</Link>
          <Link href={`/papers/${p.id}/settings`}>Template and title</Link>
        </div>
      ) : null}
    </>
  );
}
