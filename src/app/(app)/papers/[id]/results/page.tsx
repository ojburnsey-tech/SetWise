import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaperScreen } from "@/components/papers/paper-screen";
import { getUnit } from "@/lib/curriculum";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { resultRows } from "@/lib/studio/class-results";
import { Results } from "./results";

export const metadata: Metadata = { title: "What did they find hard?" };

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireTeacher();
  const { id } = await params;
  const { paper: p } = await getPaperFor(id, user.id);
  if (!p.content || p.status !== "ready") notFound();
  return (
    <PaperScreen paper={p} title="What did they find hard?" lede="Type the class average for each question to see which topics to go over again. Use averages only, never a pupil’s name or mark.">
      <Results id={p.id} classId={p.classId} subject={`${p.request.subject}:${p.request.level}`} unit={p.request.unit} topics={getUnit(p.request.subject, p.request.unit)?.topics ?? []} rows={resultRows(p.content)} />
    </PaperScreen>
  );
}
