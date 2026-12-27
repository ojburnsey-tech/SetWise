"use client";

import { Button } from "@/components/ui/button";
import { useApple } from "@/lib/platform";
import type { Clash, SaveStatus } from "./use-paper-saver";

const WORDS: Record<SaveStatus["kind"], string> = {
  idle: "",
  saving: "Saving…",
  saved: "Saved",
  offline: "Offline",
  failed: "Not saved yet",
  signedOut: "Signed out",
  held: "Not finished",
  refused: "Not saved",
  clash: "Choose a version",
};

export function SaveState({ status, className = "" }: { status: SaveStatus; className?: string }) {
  const { kind, text } = status;
  const calm = kind === "saved" || kind === "saving";
  return (
    <span role="status" title={text} data-save={kind} className={`inline-flex items-center gap-1.5 text-[13px] whitespace-nowrap ${calm ? "text-text-3" : "font-semibold text-warn-ink"} ${className}`}>
      {kind === "saved" ? (
        <svg key="tick" width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="sw-tick"><path d="M2.5 7.5l3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      ) : kind === "idle" ? null : <span aria-hidden="true" className={`size-1.5 rounded-full bg-current ${kind === "saving" ? "sw-pulse" : ""}`} />}
      {WORDS[kind]}
    </span>
  );
}

const arrow = <path d="M4 2.5L1.5 5.5 4 8.5M1.8 5.5h7.7a4 4 0 010 8H6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />;

export function UndoRedo({ past, future, busy, undo, redo, className = "" }: { past?: string; future?: string; busy: boolean; undo: () => void; redo: () => void; className?: string }) {
  const apple = useApple();
  const key = apple ? "⌘" : "Ctrl+";
  const button = "sw-press flex size-10 items-center justify-center rounded-full hover:bg-[rgb(21_23_28/0.08)] aria-disabled:opacity-30 aria-disabled:hover:bg-transparent";
  return (
    <span className={`inline-flex shrink-0 ${className}`}>
      <button type="button" aria-label={past ? `Undo ${past}` : "Undo"} title={past ? `Undo ${past} (${key}Z)` : "Nothing to undo"} aria-disabled={busy || !past} onClick={() => { if (!busy && past) undo(); }} className={button}>
        <svg width="16" height="16" viewBox="0 0 15 15" fill="none" aria-hidden="true">{arrow}</svg>
      </button>
      <button type="button" aria-label={future ? `Redo ${future}` : "Redo"} title={future ? `Redo ${future} (${apple ? "⇧⌘Z" : "Ctrl+Y"})` : "Nothing to redo"} aria-disabled={busy || !future} onClick={() => { if (!busy && future) redo(); }} className={button}>
        <svg width="16" height="16" viewBox="0 0 15 15" fill="none" aria-hidden="true" className="-scale-x-100">{arrow}</svg>
      </button>
    </span>
  );
}

export function ClashCard({ clash, name, looking, look, mine, theirs, words }: { clash: Clash; name: string; looking: boolean; look: (on: boolean) => void; mine: () => void; theirs: () => void; words: string }) {
  return (
    <div role="alertdialog" aria-label={`${name} changed somewhere else`} className="sw-toast fixed inset-x-3 top-[76px] z-[70] mx-auto grid max-w-[520px] gap-3 rounded-[22px] bg-white p-4 shadow-[0_0_0_0.5px_rgb(21_23_28/0.14),0_18px_50px_rgb(20_30_60/0.28)]">
      <div>
        <h2 className="m-0 text-[17px] font-[650]">{clash.gone ? `${name} isn’t on this paper any more` : `${name} was changed in two places`}</h2>
        <p className="m-0 mt-0.5 text-sm text-text-2">{clash.gone ? "It was removed in another tab or on another device. Copy your words first if you want to keep them." : "It was also changed in another tab or on another device. Which one do you want?"}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {clash.gone ? (
          <Button size="sm" onClick={() => void navigator.clipboard?.writeText(words)}>Copy my words</Button>
        ) : (
          <>
            <Button size="sm" onClick={mine}>Keep mine</Button>
            <Button size="sm" variant="outline" aria-pressed={looking} onClick={() => look(!looking)}>{looking ? "Show mine" : "Look at the other one"}</Button>
          </>
        )}
        <Button size="sm" variant="ghost" onClick={theirs}>{clash.gone ? "Carry on without it" : "Use the other one"}</Button>
      </div>
    </div>
  );
}
