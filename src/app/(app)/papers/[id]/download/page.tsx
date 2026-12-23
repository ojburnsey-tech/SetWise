import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { DownloadOptions } from "./options";

export const metadata: Metadata = { title: "Download" };

export default async function Download({ params }: { params: Promise<{ id: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { paper: p, owner } = await getPaperFor(id, user.id, dept?.org.id);
  return (
    <Panel as="section" className="mx-auto flex max-w-[640px] flex-col gap-5 p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="m-0 text-[26px] font-[680] tracking-[-0.025em]">Download</h1>
          <p className="m-0 mt-1 text-text-3">{p.title}</p>
        </div>
        <ButtonLink href={`/papers/${id}`} variant="ghost" size="sm">
          Back
        </ButtonLink>
      </div>
      <DownloadOptions id={id} paperOnly={Boolean(!owner && p.hideMarkSchemeUntil && p.hideMarkSchemeUntil > new Date())} noScheme={Boolean(p.content && !p.content.questions.some((q) => q.markScheme.length))} />
      {p.content && <ButtonLink href={"/papers/" + id + "/copies"} variant="outline">Adapt a pupil copy</ButtonLink>}
      {p.content && p.status === "ready" && <ButtonLink href={"/papers/" + id + "/marking"} variant="outline">Marking pack</ButtonLink>}
    </Panel>
  );
}
