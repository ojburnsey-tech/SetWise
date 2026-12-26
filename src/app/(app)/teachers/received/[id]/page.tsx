import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Back, PaperPreview, SchemePreview, Unchecked } from "@/components/network/parts";
import { Quick } from "@/components/network/forms";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { PageTitle } from "@/components/ui/panel";
import { requireNetwork } from "@/lib/network/access";
import { receivedItem } from "@/lib/network/sharing";
import { requireTeacher } from "@/lib/session";
import { recordId } from "@/lib/studio/papers";

export const metadata: Metadata = { title: "Sent to you" };

export default async function Received({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireTeacher();
  requireNetwork();
  const { id } = await params;
  const item = recordId.safeParse(id).success ? await receivedItem(user.id, id) : null;
  if (!item) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <Back href="/teachers/shared">Back to sent and received</Back>
      <PageTitle title={item.title} lede={`From ${item.from}`} />
      <div className="mb-5 flex flex-col gap-3 px-1">
        <Unchecked />
        <div className="flex flex-wrap items-start gap-2">
          <Quick kind="keep" id={id} label={item.savedAt ? "Open my copy" : "Save my own copy"} variant="solid" size="md" />
          <Quick kind="dismiss" id={id} label="Remove from my list" size="md" />
          <ButtonLink href={`/teachers/report/item/${id}`} variant="ghost">Report</ButtonLink>
        </div>
        <p className="m-0 text-sm text-text-2">Saving is free. You can change your copy and use it with your classes, but you can&apos;t send it on to teachers at other schools. {item.payload.kind === "question" ? "It goes in your " : "It goes in your library."}{item.payload.kind === "question" ? <Link href="/library/questions">question bank</Link> : null}{item.payload.kind === "question" ? "." : ""}</p>
        <Notice>Read it through before you use it. AI may have written it, and SetAndMark hasn&apos;t checked it.{item.answers ? "" : " It came without a mark scheme."}</Notice>
      </div>
      <PaperPreview payload={item.payload} title={item.title} />
      {item.answers ? <div className="mt-5"><SchemePreview payload={item.payload} title={item.title} /></div> : null}
    </div>
  );
}
