import { randomUUID } from "node:crypto";
import { notFound } from "next/navigation";
import { PaperScreen } from "@/components/papers/paper-screen";
import { ChangeQuestion } from "@/components/studio/change-question";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { bankList } from "@/lib/studio/bank";
import { possibleChanges } from "@/lib/studio/change";
import { digest } from "@/lib/studio/papers";

export const metadata = { title: "Swap a question" };
export const maxDuration = 300;

export default async function Change({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ q?: string }> }) {
  const { user } = await requireTeacher();
  const { id } = await params;
  const { q } = await searchParams;
  const { paper } = await getPaperFor(id, user.id);
  if (paper.status !== "ready" || !paper.content) notFound();
  const choices = possibleChanges(paper.request);
  const bank = (await bankList(user.id)).filter(row => row.unit === paper.request.unit && row.subject === paper.request.subject);
  return (
    <PaperScreen paper={paper} title="Swap a question" lede="Use a question you’ve saved, or have a new one written.">
      <ChangeQuestion id={id} start={Math.max(0, paper.content.questions.findIndex(x => String(x.number) === q))} version={digest(paper.content)} token={randomUUID()} questions={paper.content.questions}
        total={paper.content.totalMarks} bank={bank} {...choices} />
    </PaperScreen>
  );
}
