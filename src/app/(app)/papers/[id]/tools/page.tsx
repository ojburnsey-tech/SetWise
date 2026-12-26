import { notFound } from "next/navigation";
import { PaperScreen } from "@/components/papers/paper-screen";
import { SaveQuestions } from "@/components/studio/save-questions";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { digest } from "@/lib/studio/papers";

export const metadata = { title: "Save questions" };

export default async function Tools({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireTeacher();
  const { id } = await params;
  const { paper } = await getPaperFor(id, user.id);
  if (!paper.content || paper.status !== "ready") notFound();
  const version = digest(paper.content);
  return (
    <PaperScreen paper={paper} title="Save questions" lede="Keep questions to use again in another paper."
      actions={<ButtonLink href="/library/questions" variant="outline">Question bank</ButtonLink>}>
      <Panel>
        <SaveQuestions id={id} version={version} questions={paper.content.questions} />
      </Panel>
    </PaperScreen>
  );
}
