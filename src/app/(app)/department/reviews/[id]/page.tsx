import { randomUUID } from "node:crypto";
import { DownloadLink } from "@/components/ui/download-link";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarkSchemeTabs } from "@/app/(app)/papers/[id]/mark-scheme/tabs";
import { PageHead } from "@/components/app/page-head";
import { CaseStudies, PaperHeader, QuestionView } from "@/components/papers/paper-view";
import { ReviewForm } from "@/components/studio/review-forms";
import { buttonClass, ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Panel, Pill } from "@/components/ui/panel";
import { getSubject } from "@/lib/curriculum";
import { requireTeacher } from "@/lib/session";
import { reviewDetail } from "@/lib/studio/reviews";
import { reviewLabels } from "@/lib/studio/types";

export const metadata = { title:"Review paper" };

export default async function ReviewPaper({ params,searchParams }: { params:Promise<{ id:string }>; searchParams:Promise<{ saved?:string }> }) {
  const { user, dept } = await requireTeacher();
  if (!dept) notFound();
  const { id } = await params;
  const data = await reviewDetail({ userId:user.id, organizationId:dept.org.id },id);
  if (!data) notFound();
  const { state, content, hidden, owner } = data;
  const levelLabel = [data.level,getSubject(data.subject)?.name].filter(Boolean).join(" ");
  const file = "/api/reviews/" + id + "/file?v=" + data.version + "&round=" + data.round;
  const { saved } = await searchParams;
  const token = randomUUID();
  return (
    <>
      <PageHead back={{ href: "/department/folders?folder=" + data.folderId, label: data.folderName }} kicker={reviewLabels[state]} title={data.title} lede={levelLabel + " · " + data.author + " · Round " + data.round} />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        {owner && <>
          <ButtonLink variant="outline" href={"/papers/" + data.paperId}>Edit paper</ButtonLink>
          <ButtonLink variant="quiet" href={"/papers/" + data.paperId + "/review"}>Manage submission</ButtonLink>
        </>}
        {data.canDownload && <>
          <DownloadLink className={buttonClass()} href={file + "&format=pdf"}>Paper PDF</DownloadLink>
          <DownloadLink className={buttonClass("outline")} href={file + "&format=docx"}>Paper Word</DownloadLink>
          <DownloadLink className={buttonClass("outline")} href={file + "&format=pdf&what=marking"}>Marking pack PDF</DownloadLink>
          <DownloadLink className={buttonClass("outline")} href={file + "&format=docx&what=marking"}>Marking pack Word</DownloadLink>
          {!hidden && <>
            <DownloadLink className={buttonClass("outline")} href={file + "&format=pdf&what=markscheme"}>Answers PDF</DownloadLink>
            <DownloadLink className={buttonClass("outline")} href={file + "&format=docx&what=markscheme"}>Answers Word</DownloadLink>
          </>}
        </>}
        {!data.canDownload && <Pill tone="warn">Review copy only</Pill>}
      </div>
      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-4">
          {data.demo && <Notice>This is a sample. Check the wording, sources and answers before use.</Notice>}
          {hidden && <Notice>The author has temporarily hidden the answers. Comments and approval are paused too.</Notice>}
          {state === "edited" && <Notice>Only you can see these changes. Submit the new version for another review.</Notice>}
          {owner && state === "submitted" && <Notice tone="info">A different head or admin must check this paper. You cannot approve your own work.</Notice>}
          <Link href="#comments" className="inline-block font-semibold underline underline-offset-4 lg:hidden">Go to comments and review</Link>
          <article aria-label="Review copy" className="paper-sheet min-w-0 space-y-4 px-4 py-7 break-words sm:px-10">
            <PaperHeader c={content} levelLabel={levelLabel} />
            <ul className="list-disc pl-5">{content.instructions.map((line,i) => <li key={i}>{line}</li>)}</ul>
            <CaseStudies c={content} />
            {content.questions.map(q => <QuestionView key={q.number} q={q} lines={false} />)}
          </article>
          {!hidden && <MarkSchemeTabs content={content} levelLabel={levelLabel} branding={null} />}
        </div>
        <Panel as="aside" id="comments" className="min-w-0 scroll-mt-28 space-y-4">
          <h2 className="text-xl font-semibold">Comments</h2>
          {saved === "comment" && <p role="status">Comment added.</p>}
          {data.comments.length ? <ol className="divide-y divide-line">
            {data.comments.map(note => <li key={note.id} className="space-y-1 py-3">
              <p className="text-sm font-semibold">{note.name || "Teacher"} · {note.question ? "Question " + note.question : "Whole paper"}</p>
              <p className="text-xs text-text-3">Round {note.round} · {note.team ? "Team" : "Review only"}</p>
              <p className="break-words whitespace-pre-line">{note.text}</p>
            </li>)}
          </ol> : <p className="text-text-2">{hidden ? "Comments hidden." : "No comments yet."}</p>}
          {!hidden && state !== "edited" && <ReviewForm key={token} id={id} round={data.round} version={data.version} token={token}
            canDecide={data.canDecide} approved={state === "approved"} questions={content.questions.map(q => q.number)} />}
        </Panel>
      </div>
    </>
  );
}
