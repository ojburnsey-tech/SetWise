import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { About, Back, Unchecked } from "@/components/network/parts";
import { Quick } from "@/components/network/forms";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { requireNetwork } from "@/lib/network/access";
import { viewTeacher } from "@/lib/network/people";
import { requireTeacher } from "@/lib/session";
import { recordId } from "@/lib/studio/papers";

export const metadata: Metadata = { title: "Teacher" };

export default async function Person({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireTeacher();
  requireNetwork();
  const { id } = await params;
  const found = recordId.safeParse(id).success ? await viewTeacher(user.id, id) : null;
  if (!found) notFound();
  const { card, standing } = found;
  return (
    <div className="max-w-2xl">
      <Back />
      <Panel className="flex flex-col gap-5">
        <div className="break-words">
          <h1 className="tracking-display m-0 mb-1 text-[32px] leading-[1.1] font-[680]">{card.name}</h1>
          <About card={card} />
          <div className="mt-2"><Unchecked /></div>
        </div>
        {standing === "connected" ? <p className="m-0">You&apos;re connected. To send something, open a paper and choose <strong className="font-semibold">Share</strong>, or open your question bank.</p> : null}
        {standing === "asked" ? <p className="m-0">You&apos;ve asked to connect. They haven&apos;t answered yet.</p> : null}
        <div className="flex flex-wrap items-start gap-2">
          {standing === "none" ? <Quick kind="ask" id={id} label="Ask to connect" variant="solid" size="md" /> : null}
          {standing === "asking" ? <><Quick kind="accept" id={id} label="Accept request" variant="solid" size="md" /><Quick kind="decline" id={id} label="Decline" size="md" /></> : null}
          {standing === "asked" ? <Quick kind="leave" id={id} label="Withdraw request" size="md" /> : null}
          {standing === "connected" ? <Quick kind="leave" id={id} label="Disconnect" size="md" confirm="You won't be able to send each other anything. Unsaved items you've shared disappear. Saved copies stay." /> : null}
          <Quick kind="block" id={id} label="Block" size="md" confirm="They won't be able to find you, connect or send you anything. We don't tell them." />
          <ButtonLink href={`/teachers/report/profile/${id}`} variant="ghost">Report</ButtonLink>
        </div>
      </Panel>
    </div>
  );
}
