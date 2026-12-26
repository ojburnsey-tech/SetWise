import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/app/page-head";
import { About, Unchecked } from "@/components/network/parts";
import { LinkMaker, Quick } from "@/components/network/forms";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { membership, requireNetwork } from "@/lib/network/access";
import { myPeople } from "@/lib/network/people";
import { LIMITS } from "@/lib/network/types";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Teachers" };

const DONE: Record<string, string> = {
  connected: "You're connected.",
  blocked: "Blocked. They can't find you, contact you or send you anything. We don't tell them.",
  reported: "Thank you. We'll look at your report and email you what we decide.",
};

export default async function Teachers({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  const { user } = await requireTeacher();
  requireNetwork();
  const [{ done }, me] = await Promise.all([searchParams, membership(user.id)]);
  if (!me) {
    return (
      <>
        <PageHead title="Teachers" lede="Connect with teachers you know at other schools, and swap papers and questions." />
        <Panel className="flex max-w-2xl flex-col gap-4">
          <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5">
            <li>You choose what to send, and who gets it. Nothing is shared automatically.</li>
            <li>They get their own copy, with the mark scheme only if you include it.</li>
            <li>There are no messages or comments, and you can block or report anyone.</li>
          </ul>
          <div className="flex flex-wrap items-center gap-4">
            <ButtonLink href="/teachers/profile?next=/teachers" size="lg">Get started</ButtonLink>
            <Link href="/safety" className="font-semibold">How we keep it safe</Link>
          </div>
        </Panel>
      </>
    );
  }
  const people = await myPeople(user.id);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHead title="Teachers" lede="Send papers and questions to teachers you're connected to." />
        <nav aria-label="Teachers" className="mb-6 flex flex-wrap gap-2">
          <ButtonLink href="/teachers/shared" variant="outline">Sent and received</ButtonLink>
          <ButtonLink href="/teachers/find" variant="outline">Find teachers</ButtonLink>
          <ButtonLink href="/teachers/profile" variant="outline">Your profile</ButtonLink>
        </nav>
      </div>
      <div className="mb-4 flex flex-col gap-3 empty:hidden">
        {done && DONE[done] ? <Notice tone="info">{DONE[done]}</Notice> : null}
        {me.pausedAt ? <Notice>Your profile and sharing are paused. You can still use the rest of Setwise. <Link href="/teachers/decisions" className="font-semibold">See why, and what you can do</Link></Notice> : null}
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          {people.asking.length ? (
            <Panel>
              <h2 className="m-0 mb-2 text-[19px] font-[650]">Asking to connect</h2>
              <Unchecked />
              <ul className="m-0 mt-2 list-none p-0">
                {people.asking.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-start justify-between gap-3 border-t border-line py-3">
                    <div className="min-w-0 break-words"><Link href={`/teachers/people/${p.id}`} className="font-semibold">{p.name}</Link><About card={p} /></div>
                    <div className="flex gap-2">
                      <Quick kind="accept" id={p.id} label="Accept" about={p.name} variant="solid" />
                      <Quick kind="decline" id={p.id} label="Decline" about={p.name} />
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
          <Panel>
            <h2 className="m-0 mb-2 text-[19px] font-[650]">Your connections</h2>
            {people.connected.length ? (
              <ul className="m-0 list-none p-0">
                {people.connected.map((p) => (
                  <li key={p.id} className="border-t border-line py-3 break-words first:border-t-0"><Link href={`/teachers/people/${p.id}`} className="font-semibold">{p.name}</Link><About card={p} /></li>
                ))}
              </ul>
            ) : <p className="m-0 text-text-2">Nobody yet. Send a link to a teacher you know to get started.</p>}
          </Panel>
          {people.asked.length ? (
            <Panel>
              <h2 className="m-0 mb-2 text-[19px] font-[650]">Waiting for an answer</h2>
              <ul className="m-0 list-none p-0">
                {people.asked.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3 first:border-t-0"><span className="font-semibold">{p.name}</span><Quick kind="leave" id={p.id} label="Withdraw" about={`request to ${p.name}`} /></li>
                ))}
              </ul>
            </Panel>
          ) : null}
        </div>
        <div className="flex flex-col gap-5">
          <Panel as="aside" className="flex flex-col gap-3">
            <h2 className="m-0 text-[19px] font-[650]">Connect by link</h2>
            <p className="m-0 text-text-2">Send it to one teacher by email or message. It works once and lasts {LIMITS.linkDays} days. Whoever opens it first can connect with you.</p>
            <LinkMaker />
            {people.links ? <div className="border-t border-line pt-3"><p className="m-0 mb-2 text-sm text-text-2">{people.links} unused {people.links === 1 ? "link" : "links"}</p><Quick kind="dropLinks" label="Cancel unused links" /></div> : null}
          </Panel>
          <Panel as="aside" className="flex flex-col gap-2">
            <h2 className="m-0 text-[19px] font-[650]">Lists</h2>
            <p className="m-0 text-text-2">Group teachers so you can send to them all at once. Only you can see your lists.</p>
            <Link href="/teachers/lists" className="font-semibold">Manage lists</Link>
          </Panel>
          {people.blocked.length ? (
            <Panel as="aside">
              <h2 className="m-0 mb-2 text-[19px] font-[650]">Blocked</h2>
              <ul className="m-0 list-none p-0">
                {people.blocked.map((p) => <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3 first:border-t-0"><span>{p.name}</span><Quick kind="unblock" id={p.id} label="Unblock" about={p.name} /></li>)}
              </ul>
            </Panel>
          ) : null}
          <p className="m-0 px-1 text-sm text-text-3"><Link href="/safety">Rules, reporting and appeals</Link></p>
        </div>
      </div>
    </>
  );
}
