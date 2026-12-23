import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChangeQuestion } from "@/components/studio/change-question";
import { PageTitle } from "@/components/ui/panel";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { bankList } from "@/lib/studio/bank";
import { possibleChanges } from "@/lib/studio/change";
import { digest } from "@/lib/studio/papers";

export const metadata = { title: "Change a question" };
export const maxDuration = 300;

export default async function Change({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireTeacher();
  const { id } = await params;
  const { paper } = await getPaperFor(id, user.id);
  if (paper.status !== "ready" || !paper.content) notFound();
  const choices = possibleChanges(paper.request);
  const bank = (await bankList(user.id)).filter(row => row.unit === paper.request.unit && row.subject === paper.request.subject);
  return (
    <div className="mx-auto max-w-3xl">
      <Link href={"/papers/" + id + "/tools"} className="mb-4 inline-block font-semibold underline underline-offset-4">Back to paper tools</Link>
      <PageTitle title="Change a question" lede={paper.title} />
      <ChangeQuestion id={id} version={digest(paper.content)} token={randomUUID()} questions={paper.content.questions}
        total={paper.content.totalMarks} bank={bank} {...choices} />
    </div>
  );
}
