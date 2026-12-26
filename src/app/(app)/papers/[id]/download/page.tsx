import type { Metadata } from "next";
import Link from "next/link";
import { PaperScreen } from "@/components/papers/paper-screen";
import { Panel } from "@/components/ui/panel";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { DownloadOptions } from "./options";

export const metadata: Metadata = { title: "Download" };

export default async function Download({ params }: { params: Promise<{ id: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { paper: p, owner } = await getPaperFor(id, user.id, dept?.org.id);
  const ready = Boolean(p.content && p.status === "ready");
  return (
    <PaperScreen paper={p} title="Download" lede="Prints on A4. Downloading is always free.">
      <Panel>
        <DownloadOptions id={id} paperOnly={Boolean(!owner && p.hideMarkSchemeUntil && p.hideMarkSchemeUntil > new Date())} noScheme={Boolean(p.content && !p.content.questions.some((q) => q.markScheme.length))} />
      </Panel>
      {ready ? (
        <nav aria-label="Also for this paper" className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            { href: "copies", label: "Pupil copies", note: "Large print, plainer wording or extra prompts." },
            { href: "marking", label: "Marking pack", note: "A blank mark sheet and feedback sheets." },
          ].map((x) => (
            <Link key={x.href} href={`/papers/${id}/${x.href}`} aria-label={x.label} className="sw-press rounded-[24px] bg-white p-6 text-text no-underline hover:bg-[#f8f9fb]">
              <span className="block text-[17px] font-semibold">{x.label}</span>
              <span className="mt-1 block text-sm text-text-2">{x.note}</span>
            </Link>
          ))}
        </nav>
      ) : null}
    </PaperScreen>
  );
}
