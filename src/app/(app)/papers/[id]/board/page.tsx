import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { Board } from "./board";

export const metadata: Metadata = { title: "Show on the board" };

export default async function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { paper: p, owner } = await getPaperFor(id, user.id, dept?.org.id);
  if (!p.content || p.status !== "ready") notFound();
  const held = !owner && p.hideMarkSchemeUntil !== null && p.hideMarkSchemeUntil > new Date();
  const questions = held ? p.content.questions.map((q) => ({ ...q, markScheme: [], modelAnswer: undefined })) : p.content.questions;
  return <Board back={`/papers/${p.id}`} content={{ ...p.content, title: p.title, questions }} held={held} />;
}
