import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHead } from "@/components/app/page-head";
import { Back, PaperPreview, SchemePreview } from "@/components/network/parts";
import { SendForm } from "@/components/network/forms";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { membership, requireNetwork } from "@/lib/network/access";
import { myLists, myPeople } from "@/lib/network/people";
import { shareSource, sharingOff } from "@/lib/network/sharing";
import { requireTeacher } from "@/lib/session";
import { recordId, StudioError } from "@/lib/studio/papers";

export const metadata: Metadata = { title: "Send to a teacher" };

export default async function Send({ params }: { params: Promise<{ kind: string; id: string }> }) {
  const { user } = await requireTeacher();
  requireNetwork();
  const { kind, id } = await params;
  if ((kind !== "paper" && kind !== "question") || !recordId.safeParse(id).success) notFound();
  const me = await membership(user.id);
  if (!me) redirect("/teachers");
  const back = <Back href={kind === "paper" ? `/papers/${id}/share` : "/library/questions"}>{kind === "paper" ? "Share" : "Question bank"}</Back>;
  let source;
  try {
    source = await shareSource(user.id, kind, id);
  } catch (e) {
    if (!(e instanceof StudioError)) throw e;
    return <div className="max-w-2xl">{back}<PageHead title="Send to a teacher" /><Notice>{e.message}</Notice></div>;
  }
  if (!source) notFound();
  const [people, lists, off] = await Promise.all([myPeople(user.id), myLists(user.id), sharingOff(user.id, source.organizationId)]);
  return (
    <>
      {back}
      <PageHead title="Send to a teacher" lede={source.title} />
      <div className="mb-5 flex max-w-3xl flex-col gap-3 empty:hidden">
        {me.pausedAt ? <Notice>Your sharing is paused, so you can&apos;t send anything at the moment.</Notice> : null}
        {off ? <Notice>Your department has switched off sharing with other schools. You can still send to teachers in your department.</Notice> : null}
      </div>
      {people.connected.length ? (
        <SendForm kind={kind} id={id} version={source.version} token={randomUUID()} people={people.connected.map(({ id, name }) => ({ id, name }))} lists={lists} hasAnswers={source.hasAnswers}
          paperView={<PaperPreview payload={source.payload} title={source.title} />} schemeView={source.hasAnswers ? <SchemePreview payload={source.payload} title={source.title} /> : null} />
      ) : (
        <Panel className="flex max-w-2xl flex-col items-start gap-3">
          <p className="m-0">Connect with a teacher first. You can send them a link.</p>
          <ButtonLink href="/teachers">Go to Teachers</ButtonLink>
        </Panel>
      )}
    </>
  );
}
