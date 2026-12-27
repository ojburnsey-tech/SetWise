import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaperScreen } from "@/components/papers/paper-screen";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { DownloadLink } from "@/components/ui/download-link";
import { Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { readCode, spokenCode } from "@/lib/papers/code";
import { codeOf, findPrinted } from "@/lib/papers/printed";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Printed paper" };

export default async function Printed({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ code?: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const code = readCode((await searchParams).code ?? "");
  const { paper: p, owner } = await getPaperFor(id, user.id, dept?.org.id);
  const found = code ? await findPrinted(code) : null;
  if (!p.content || !found || found.paperId !== id) notFound();
  const held = !owner && p.hideMarkSchemeUntil && p.hideMarkSchemeUntil > new Date();
  const current = owner && (await codeOf({ ...p, content: p.content })) === found.code;
  const file = (what: string, format: string) => `/api/papers/${id}/file?code=${found.code}&what=${what}&format=${format}`;
  const scheme = !held && found.content.questions.some((q) => q.markScheme.length);
  return (
    <PaperScreen paper={p} title={`Code ${spokenCode(found.code)}`} lede={`First printed on ${found.createdAt.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" })}.`}>
      <Panel as="section" className="flex flex-col gap-5">
        <div>
          <h2 className="m-0 text-[21px] font-[680] tracking-[-0.02em]">{found.content.title}</h2>
          <p className="m-0 mt-1 text-text-2">{found.content.questions.length} questions, {found.content.totalMarks} marks, {found.content.minutes} minutes</p>
        </div>
        {owner && !current ? <Notice>The paper has changed since these pages were printed. The files below are the exact questions and answers from that day.</Notice> : null}
        {held ? <p className="m-0">The mark scheme is being held back by the teacher who shared this paper.</p> : null}
        <div className="flex flex-wrap gap-2">
          {scheme ? <DownloadLink className={buttonClass("solid", "lg")} href={file("markscheme", "pdf")}>Matching mark scheme</DownloadLink> : null}
          <DownloadLink className={buttonClass("outline", "lg")} href={file("paper", "pdf")}>Same paper again</DownloadLink>
        </div>
        <p className="m-0 text-sm text-text-2">
          Both are PDFs. {scheme ? <DownloadLink href={file("both", "docx")}>Get both as a Word file</DownloadLink> : null}
        </p>
      </Panel>
      <div className="mt-4"><ButtonLink href={`/papers/${id}`} variant="quiet">Open the paper as it is now</ButtonLink></div>
    </PaperScreen>
  );
}
