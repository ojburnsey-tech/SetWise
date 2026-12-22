import Link from "next/link";
import { notFound } from "next/navigation";
import { SaveQuestions } from "@/components/studio/save-questions";
import { ButtonLink } from "@/components/ui/button";
import { PageTitle, Panel } from "@/components/ui/panel";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { digest } from "@/lib/studio/papers";

export const metadata = { title: "Paper tools" };

export default async function Tools({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireTeacher();
  const { id } = await params;
  const { paper } = await getPaperFor(id, user.id);
  if (!paper.content || paper.status !== "ready") notFound();
  const version = digest(paper.content);
  return (
    <div className="mx-auto max-w-3xl">
      <Link href={"/papers/" + id} className="mb-4 inline-block font-semibold underline underline-offset-4">Back to paper</Link>
      <div className="flex flex-wrap items-start justify-between gap-x-3">
        <PageTitle title="Paper tools" lede={paper.title} />
        <ButtonLink href={"/papers/" + id + "/change"} variant="outline" className="mb-5">Change a question</ButtonLink>
        <ButtonLink href="/library/questions" variant="outline" className="mb-5">Question bank</ButtonLink>
      </div>
      <Panel>
        <SaveQuestions id={id} version={version} questions={paper.content.questions} />
      </Panel>
    </div>
  );
}
