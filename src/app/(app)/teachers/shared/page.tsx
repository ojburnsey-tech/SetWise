import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/app/page-head";
import { Back } from "@/components/network/parts";
import { Quick } from "@/components/network/forms";
import { Notice } from "@/components/ui/field";
import { Panel, Pill } from "@/components/ui/panel";
import { requireNetwork } from "@/lib/network/access";
import { receivedItems, sentItems } from "@/lib/network/sharing";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Sent and received" };

const day = (date: Date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" });

export default async function Shared({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  const { user } = await requireTeacher();
  requireNetwork();
  const [{ done }, received, sent] = await Promise.all([searchParams, receivedItems(user.id), sentItems(user.id)]);
  return (
    <div className="max-w-3xl">
      <Back />
      <PageHead title="Sent and received" lede="Items stay here for 12 months. Copies you save are yours to keep." />
      {done === "sent" ? <div className="mb-5"><Notice tone="info">Sent. Each teacher can now save their own copy.</Notice></div> : null}
      <Panel>
        <h2 className="m-0 mb-2 text-[19px] font-[650]">Sent to you</h2>
        {received.length ? (
          <ul className="m-0 list-none p-0">
            {received.map((item) => (
              <li key={item.id} className="border-t border-line py-3 break-words first:border-t-0">
                <Link href={`/teachers/received/${item.id}`} className="font-semibold">{item.title}</Link> {item.saved ? <Pill>Saved</Pill> : null}
                <span className="block text-sm text-text-3">From {item.from} · {day(item.sentAt)} · {item.answers ? "with mark scheme" : "no mark scheme"}</span>
              </li>
            ))}
          </ul>
        ) : <p className="m-0 text-text-2">Nothing yet.</p>}
      </Panel>
      <Panel className="mt-5">
        <h2 className="m-0 mb-2 text-[19px] font-[650]">Sent by you</h2>
        {sent.length ? (
          <ul className="m-0 list-none p-0">
            {sent.map((item) => (
              <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 border-t border-line py-3 first:border-t-0">
                <div className="min-w-0 break-words">
                  <span className="font-semibold">{item.title}</span> {item.removed ? <Pill tone="warn">Removed</Pill> : null}
                  <span className="block text-sm text-text-3">{item.to.length ? `To ${item.to.join(", ")}` : "Taken back"} · {day(item.sentAt)} · {item.answers ? "with mark scheme" : "no mark scheme"}</span>
                </div>
                {item.removed ? <Link href="/teachers/decisions" className="text-sm font-semibold">See why</Link> : item.to.length ? <Quick kind="takeBack" id={item.id} label="Take back" about={item.title} confirm="This removes it from anyone who hasn't saved a copy. Saved copies stay." /> : null}
              </li>
            ))}
          </ul>
        ) : <p className="m-0 text-text-2">Nothing yet. Open a paper and choose Share to send your first one.</p>}
      </Panel>
    </div>
  );
}
