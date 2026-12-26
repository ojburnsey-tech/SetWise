import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/app/page-head";
import { Back } from "@/components/network/parts";
import { ReportForm } from "@/components/network/forms";
import { Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { requireNetwork } from "@/lib/network/access";
import { viewTeacher } from "@/lib/network/people";
import { receivedItem } from "@/lib/network/sharing";
import { requireTeacher } from "@/lib/session";
import { recordId } from "@/lib/studio/papers";

export const metadata: Metadata = { title: "Report" };

export default async function Report({ params }: { params: Promise<{ kind: string; id: string }> }) {
  const { user } = await requireTeacher();
  requireNetwork();
  const { kind, id } = await params;
  if ((kind !== "profile" && kind !== "item") || !recordId.safeParse(id).success) notFound();
  const item = kind === "item" ? await receivedItem(user.id, id) : null;
  const name = kind === "item" ? item?.from : (await viewTeacher(user.id, id))?.card.name;
  if (!name) notFound();
  return (
    <div className="max-w-2xl">
      <Back href={kind === "item" ? `/teachers/received/${id}` : `/teachers/people/${id}`}>{kind === "item" ? "This item" : name}</Back>
      <PageHead title={item ? "Report this item" : `Report ${name}`} lede={item ? `${item.title}, from ${name}` : undefined} />
      <div className="mb-5"><Notice>If someone is in immediate danger, call 999 first. If you&apos;re worried about a child, follow your school&apos;s safeguarding procedure too.</Notice></div>
      <Panel className="flex flex-col gap-5">
        <p className="m-0 text-text-2">We don&apos;t tell {name} who reported them. We keep a copy of what you&apos;re reporting so that we can check it.</p>
        <ReportForm kind={kind} id={id} name={name} />
      </Panel>
    </div>
  );
}
