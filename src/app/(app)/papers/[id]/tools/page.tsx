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
      <PageTitle title="Paper tools" lede={paper.title} />
      <nav aria-label="Tools for this paper" className="mb-5 flex flex-wrap gap-2">
        <ButtonLink href={"/papers/" + id + "/copies"} variant="outline">Pupil copies</ButtonLink>
        <ButtonLink href={"/papers/" + id + "/marking"} variant="outline">Marking pack</ButtonLink>
        <ButtonLink href={"/papers/" + id + "/change"} variant="outline">Change a question</ButtonLink>
        <ButtonLink href={"/papers/" + id + "/review"} variant="outline">Department review</ButtonLink>
        <ButtonLink href="/library/questions" variant="outline">Question bank</ButtonLink>
      </nav>
      <Panel>
        <SaveQuestions id={id} version={version} questions={paper.content.questions} />
      </Panel>
    </div>
  );
}
