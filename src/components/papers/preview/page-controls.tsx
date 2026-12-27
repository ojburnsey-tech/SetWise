"use client";

import { useRef, useState, useTransition } from "react";
import { savePaperEdit } from "@/app/actions/edit-paper";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import type { PaperEdit } from "@/lib/studio/revise";

export type PageSetup = { version: string; fit: boolean; starts: number[]; questions: number[] };

export function PageControls({ id, setup, count }: { id: string; setup: PageSetup; count: number | null }) {
  const [pending, start] = useTransition();
  const [undo, setUndo] = useState<{ previous: string; version: string; was: number | null } | null>(null);
  const [problem, setProblem] = useState("");
  const retry = useRef<{ input: string; token: string } | null>(null);
  const { version, fit, questions } = setup;
  const starts = fit ? [] : setup.starts;
  const changed = undo?.version === version ? undo : null;

  function save(edit: PaperEdit) {
    if (pending) return;
    const input = JSON.stringify([version, edit]);
    if (retry.current?.input !== input) retry.current = { input, token: crypto.randomUUID() };
    const { token } = retry.current;
    setProblem("");
    start(async () => {
      try {
        const result = await savePaperEdit(id, version, token, edit);
        if ("error" in result) return setProblem(result.error);
        retry.current = null;
        setUndo(edit.kind === "restore" ? null : { ...result, was: count });
      } catch {
        setProblem("That couldn’t be saved. Check your connection and try again.");
      }
    });
  }

  const pagesNow = count === null || !changed?.was ? "" : count === changed.was ? `Still ${count} ${count === 1 ? "page" : "pages"}.` : `Now ${count} ${count === 1 ? "page" : "pages"}, was ${changed.was}.`;
  return (
    <div className="mb-4 grid gap-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant="outline" className="rounded-full!" aria-pressed={fit} disabled={pending} onClick={() => save({ kind: "pages", starts: [], fit: !fit })}>
          {fit ? "Use normal spacing" : "Fit to fewer pages"}
        </Button>
        {changed ? <Button type="button" size="sm" variant="quiet" disabled={pending} onClick={() => save({ kind: "restore", previous: changed.previous })}>Undo</Button> : null}
        <span role="status" className="text-sm text-text-2">{pending ? "Changing the pages" : pagesNow}</span>
      </div>
      {questions.length ? (
        <div role="group" aria-label="Start on a new page" className="flex min-w-0 items-center gap-1.5 overflow-x-auto py-0.5 pl-0.5">
          <span className="shrink-0 pr-1 text-sm font-semibold">Start on a new page</span>
          {questions.map((number) => {
            const on = starts.includes(number);
            return (
              <button key={number} type="button" aria-pressed={on} aria-label={`Question ${number}`} disabled={pending}
                onClick={() => save({ kind: "pages", starts: on ? starts.filter((n) => n !== number) : [...starts, number], fit: false })}
                className={`sw-press h-9 min-w-10 shrink-0 rounded-full px-2.5 text-sm ${on ? "bg-ink font-semibold text-white" : "bg-white/80 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.14)]"}`}>
                {on ? "✓ " : ""}{number}
              </button>
            );
          })}
        </div>
      ) : null}
      {problem ? <Notice tone="danger">{problem}</Notice> : null}
    </div>
  );
}
