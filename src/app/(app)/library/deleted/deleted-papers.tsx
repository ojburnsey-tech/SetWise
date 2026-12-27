"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deleteAllNow, deleteNow, restorePaper, type FileResult } from "@/app/actions/paper-file";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { showToast } from "@/lib/toast";
import { attempt } from "@/lib/trouble";

type Item = { id: string; title: string; detail: string; days: number };

export function DeletedPapers({ papers }: { papers: Item[] }) {
  const router = useRouter();
  const [gone, setGone] = useState<string[]>([]);
  const [busy, setBusy] = useState("");
  const [asking, setAsking] = useState<Item | "all" | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const left = papers.filter((p) => !gone.includes(p.id));

  async function run(ids: string[], work: () => Promise<FileResult>, done: () => void) {
    setBusy(ids[0] ?? "all");
    await attempt(async () => {
      const result = await work();
      if ("error" in result) showToast({ text: result.error, tone: "problem" });
      else done();
      setGone((now) => [...now, ...ids]);
      router.refresh();
    });
    setBusy("");
  }

  function ask(what: Item | "all") {
    setAsking(what);
    box.current?.showModal();
  }

  if (!left.length) {
    return (
      <Panel className="flex flex-col items-start gap-3">
        <p className="m-0 text-[17px]">There&rsquo;s nothing here.</p>
        <Link href="/library" className="font-semibold">All papers</Link>
      </Panel>
    );
  }
  return (
    <>
      <Panel className="py-2!">
        <ul className="m-0 list-none p-0">
          {left.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line py-3.5 first:border-t-0">
              <span className="min-w-0 flex-1 basis-56">
                <span className="block font-semibold [overflow-wrap:anywhere]">{p.title}</span>
                <span className="block text-[13px] text-text-2">{p.detail}. {p.days === 1 ? "1 day left" : `${p.days} days left`}</span>
              </span>
              <span className="flex gap-1.5">
                <Button size="sm" variant="outline" disabled={busy === p.id} aria-label={`Put back ${p.title}`} onClick={() => void run([p.id], () => restorePaper(p.id), () =>
                  showToast({ text: "Back in All papers.", action: { label: "Open it", run: () => router.push(`/papers/${p.id}`) } }))}>Put back</Button>
                <Button size="sm" variant="ghost" disabled={busy === p.id} aria-label={`Delete ${p.title} for good`} onClick={() => ask(p)}>Delete now</Button>
              </span>
            </li>
          ))}
        </ul>
      </Panel>
      {left.length > 1 ? <div className="mt-4"><Button variant="ghost" onClick={() => ask("all")}>Delete all {left.length} now</Button></div> : null}
      <dialog ref={box} aria-labelledby="gone-title" onClick={(event) => event.target === event.currentTarget && box.current?.close()}
        className="sw-dialog m-auto w-[min(420px,calc(100vw-24px))] rounded-[26px] bg-white p-6 text-text">
        <h2 id="gone-title" className="m-0 text-[21px] font-[680] tracking-[-0.02em]">{asking === "all" ? `Delete ${left.length} papers for good?` : "Delete this paper for good?"}</h2>
        <p className="mt-2 mb-5 text-text-2 [overflow-wrap:anywhere]">{asking && asking !== "all" ? `“${asking.title}” and its history will be removed.` : "The papers and their history will be removed."} You can&rsquo;t undo this.</p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" autoFocus onClick={() => box.current?.close()}>Keep</Button>
          <Button variant="danger" onClick={() => {
            box.current?.close();
            if (asking === "all") void run(left.map((p) => p.id), deleteAllNow, () => showToast({ text: "Deleted for good." }));
            else if (asking) void run([asking.id], () => deleteNow(asking.id), () => showToast({ text: "Deleted for good." }));
          }}>Delete for good</Button>
        </div>
      </dialog>
    </>
  );
}
