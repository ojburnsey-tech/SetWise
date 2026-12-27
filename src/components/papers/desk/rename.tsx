"use client";

import { useEffect, useRef, useState } from "react";
import { retitlePaper } from "@/app/actions/paper-file";
import { Button } from "@/components/ui/button";
import { Input, Notice } from "@/components/ui/field";
import type { GridPaper } from "@/lib/papers/types";
import { caughtTrouble } from "@/lib/trouble";

export function RenamePaper({ paper, name, close, done }: { paper: GridPaper; name: string; close: () => void; done: (name: string) => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState(name);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  useEffect(() => {
    box.current?.showModal();
    box.current?.querySelector("input")?.select();
  }, []);

  async function save() {
    const next = title.trim();
    if (next === name) return close();
    setBusy(true);
    setProblem("");
    try {
      const result = await retitlePaper(paper.id, next);
      if ("error" in result) setProblem(result.error);
      else return done(next);
    } catch (error) {
      setProblem(caughtTrouble(error).text);
    }
    setBusy(false);
  }

  return (
    <dialog ref={box} aria-labelledby="rename-title" onClose={close} onClick={(event) => event.target === event.currentTarget && close()}
      className="sw-dialog m-auto w-[min(440px,calc(100vw-24px))] rounded-[26px] bg-white p-0 text-text">
      <form onSubmit={(event) => {
        event.preventDefault();
        void save();
      }} className="flex flex-col gap-4 p-6">
        <h2 id="rename-title" className="m-0 text-[22px] font-[680] tracking-[-0.02em]">Rename paper</h2>
        {problem ? <Notice tone="danger">{problem}</Notice> : null}
        <Input aria-label="Title" value={title} maxLength={120} required onChange={(event) => setTitle(event.target.value)} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={close}>Cancel</Button>
          <Button type="submit" disabled={busy || !title.trim()}>{busy ? "Saving…" : "Save"}</Button>
        </div>
      </form>
    </dialog>
  );
}
