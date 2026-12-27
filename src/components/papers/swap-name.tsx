import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { LONGEST, SHORTEST, countUses } from "@/lib/papers/swap";
import type { PaperContent } from "@/lib/papers/types";

export function SwapName({ content, pending, save, close, children }: { content: PaperContent; pending: boolean; save: (find: string, to: string) => void; close: () => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  const [find, setFind] = useState("");
  const [to, setTo] = useState("");
  const uses = countUses(content, find);
  const typed = find.trim().length >= SHORTEST;
  const ready = uses > 0 && to.trim() && to.trim() !== find.trim();
  useEffect(() => {
    const dialog = box.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={box} aria-labelledby="swap-heading" onCancel={(event) => { event.preventDefault(); if (!pending) close(); }}
      className="sw-pop m-auto w-[min(94vw,420px)] rounded-[24px] border-0 bg-white p-5 text-text shadow-[0_20px_70px_rgb(20_30_60/0.3)] backdrop:bg-[rgb(21_23_28/0.3)]">
      <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); if (ready && !pending) save(find.trim(), to.trim()); }}>
        <div className="flex items-center justify-between gap-2">
          <h2 id="swap-heading" className="m-0 text-xl font-semibold">Change a name everywhere</h2>
          <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={close}>Cancel</Button>
        </div>
        <p className="m-0 text-sm text-text-2">Swaps a person, business or place in the sources, questions, tables and mark scheme.</p>
        <label className="grid gap-1.5 text-sm font-semibold">
          Name on the paper now
          <Input autoFocus autoComplete="off" maxLength={LONGEST} value={find} onChange={(event) => setFind(event.target.value)} className="font-normal" />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Change it to
          <Input autoComplete="off" maxLength={LONGEST} value={to} onChange={(event) => setTo(event.target.value)} className="font-normal" />
        </label>
        <p role="status" className="m-0 min-h-5 text-sm text-text-2">
          {!typed ? "" : uses ? `Found in ${uses} ${uses === 1 ? "place" : "places"}.` : "Not on this paper. Check the spelling and capital letters."}
        </p>
        {children}
        <Button type="submit" disabled={!ready || pending}>{pending ? "Changing…" : uses > 1 ? `Change all ${uses}` : "Change it"}</Button>
      </form>
    </dialog>
  );
}
