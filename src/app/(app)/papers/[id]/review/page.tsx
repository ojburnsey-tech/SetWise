import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SubmitPaper, Withdraw } from "@/components/studio/review-forms";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { PageTitle, Panel } from "@/components/ui/panel";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { activeReview, departmentFolders, reviewVersion } from "@/lib/studio/reviews";
import { reviewLabels } from "@/lib/studio/types";

export const metadata = { title:"Department review" };

export default async function Submit({ params, searchParams }: { params: Promise<{ id:string }>; searchParams: Promise<{ withdrawn?:string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { paper } = await getPaperFor(id,user.id);
  if (!paper.content || paper.status !== "ready") notFound();
  const item = await activeReview(id);
  const current = item && dept && item.authorMemberId === dept.memberId ? item : null;
  const folders = dept ? (await departmentFolders({ userId:user.id, organizationId:dept.org.id })).folders : [];
  const version = reviewVersion(paper);
  const edited = current && current.revision !== version;
  return (
    <div className="mx-auto max-w-2xl">
      <Link href={"/papers/" + id} className="mb-4 inline-block font-semibold underline underline-offset-4">Back to paper</Link>
      <PageTitle title="Department review" lede={paper.title} />
      <Panel className="space-y-5">
        {(await searchParams).withdrawn === "1" && !item && <Notice tone="info">Withdrawn. The paper is private again.</Notice>}
        {current && <div className="space-y-3">
          <h2 className="text-xl font-semibold">{edited ? reviewLabels.edited : reviewLabels[current.state]}</h2>
          <p>{edited ? "Your changes are private. Submit this version for a new review." : "Editing this paper hides it from the department until you resubmit and a colleague approves it."}</p>
          <ButtonLink href={"/department/reviews/" + current.id} variant="outline">Open review</ButtonLink>
        </div>}
        {!dept ? <ButtonLink href="/department">Set up a department</ButtonLink> : !folders.length ? (
          <>
            <p>Your department needs a folder first. The head or an admin can make one.</p>
            <ButtonLink href="/department/folders">Department folders</ButtonLink>
          </>
        ) : !current || edited ? (
          <>
            {paper.sharedWithDepartment && <Notice>Submitting removes this paper from the shared library. It will be available in the folder once approved.</Notice>}
            {paper.hideMarkSchemeUntil && paper.hideMarkSchemeUntil > new Date() && <Notice>Reviewers can read the questions but can’t approve the paper until the answer hold ends.</Notice>}
            <SubmitPaper id={id} token={randomUUID()} version={version} folders={folders} current={current?.folderId} />
          </>
        ) : null}
        {item && <Withdraw id={id} reviewId={item.id} />}
      </Panel>
    </div>
  );
}
