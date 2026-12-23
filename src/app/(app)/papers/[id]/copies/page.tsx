import Link from "next/link";
import { notFound } from "next/navigation";
import { Copies } from "@/components/studio/pupil-copies";
import { PageTitle } from "@/components/ui/panel";
import { getSubject } from "@/lib/curriculum";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { pupilPaper } from "@/lib/studio/copies";
import { digest } from "@/lib/studio/papers";

export const metadata = { title: "Pupil copies" };

export default async function Adapt({ params }: { params: Promise<{ id: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { paper } = await getPaperFor(id, user.id, dept?.org.id);
  if (!paper.content || paper.status !== "ready") notFound();
  const { level, subject } = paper.request;
  const version = digest([paper.title, paper.content]);
  return (
    <>
      <Link href={"/papers/" + id} className="mb-4 inline-block font-semibold underline underline-offset-4">Back to paper</Link>
      <PageTitle title="Pupil copies" lede="Keep the same marks, tasks and evidence. Choose the support each copy needs." />
      <Copies id={id} version={version} level={[level, getSubject(subject)?.name].filter(Boolean).join(" ")}
        paper={pupilPaper({ ...paper.content, title: paper.title })} />
    </>
  );
}
