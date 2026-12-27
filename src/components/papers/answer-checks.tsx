"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import type { Check } from "@/lib/studio/keep-up";

export type PlacedCheck = Check & { question: number };
export type NewLine = { check: PlacedCheck; text: string };

function CheckCard({ check, apply, keep }: { check: PlacedCheck; apply: (text: string) => void; keep: () => void }) {
  const { next, text, where, question } = check;
  const [wording, setWording] = useState(next ?? text);
  return (
    <div className="grid gap-2 rounded-xl bg-white p-2.5 text-text">
      <p className="m-0 text-[13px] font-semibold">Question {question}: {where}</p>
      {next !== undefined && <p className="m-0 text-sm whitespace-pre-line text-text-2"><span className="sr-only">Now: </span><s>{text}</s></p>}
      <Textarea rows={2} aria-label={`${next === undefined ? "Wording" : "Suggested wording"} for question ${question}, ${where}`} maxLength={4000} value={wording} onChange={(event) => setWording(event.target.value)} className="field-sizing-content text-sm!" />
      <div className="flex gap-1.5">
        {wording !== text && <Button size="sm" className="flex-1" disabled={!wording.trim()} onClick={() => apply(wording)}>Use this</Button>}
        <Button size="sm" variant="ghost" className="flex-1" onClick={keep}>{next === undefined ? "It’s right" : "Keep the old one"}</Button>
      </div>
    </div>
  );
}

export function AnswerChecks({ checks, change, settle }: { checks: PlacedCheck[]; change: (lines: NewLine[]) => void; settle: (texts: string[]) => void }) {
  if (!checks.length) return null;
  const ready = checks.flatMap((check) => (check.next === undefined ? [] : [{ check, text: check.next }]));
  const rest = checks.filter((check) => check.next === undefined);
  const use = (lines: NewLine[]) => {
    settle(lines.map((line) => line.text));
    change(lines);
  };
  return (
    <section aria-label="Answers to check" className="grid gap-3 rounded-2xl bg-warn-bg p-3.5 text-warn-ink">
      <div>
        <h3 className="m-0 text-[15px] font-[650]">Check {checks.length} {checks.length === 1 ? "line" : "lines"}</h3>
        <p className="m-0 mt-0.5 text-[13px]">You changed something these lines may use. {ready.length ? "Read each suggestion before you use it." : "Change the wording if it’s now wrong."}</p>
      </div>
      {ready.length > 1 && <Button size="sm" variant="outline" onClick={() => use(ready)}>Use all {ready.length} suggestions</Button>}
      {rest.length > 1 && <Button size="sm" variant="ghost" onClick={() => settle(rest.map((check) => check.text))}>{ready.length ? `The other ${rest.length} lines are right` : `All ${rest.length} lines are right`}</Button>}
      {[...ready.map(({ check }) => check), ...rest].map((check) => (
        <CheckCard key={`${check.question}-${check.id}-${check.text}-${check.next}`} check={check} apply={(text) => use([{ check, text }])} keep={() => settle([check.text])} />
      ))}
    </section>
  );
}
