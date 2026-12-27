import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input, Notice, Textarea } from "@/components/ui/field";
import { markProblem, type PartDraft, type QuestionDraft } from "@/lib/studio/editing";

type Props = {
  draft: QuestionDraft;
  onChange: (draft: QuestionDraft) => void;
  children?: ReactNode;
};

function SchemeFields({ part, change }: { part: PartDraft; change: (patch: Partial<PartDraft>) => void }) {
  const { guidance, levels, label } = part;
  const nextLevel = Math.max(0, ...levels.map(l => Number(l.level.match(/(\d+)$/)?.[1] ?? 0))) + 1;
  const updateLevel = (index: number, patch: Partial<PartDraft["levels"][number]>) =>
    change({ levels: levels.map((level,i) => i === index ? { ...level, ...patch } : level) });
  return (
    <details className="rounded-xl bg-ink-soft px-3 py-2">
      <summary className="cursor-pointer py-1 text-sm font-semibold text-ink-hover">Mark scheme {label}</summary>
      <div className="mt-2 flex flex-col gap-3">
        <p className="m-0 text-[13px] text-text-2">For points, put the marks in brackets, for example [2]. Leave a point blank to remove it.</p>
        {guidance.map((line,i) => (
          <label key={i} className="grid gap-1 text-sm font-semibold">
            Point {i+1} <span className="sr-only">for part {label}</span>
            <Textarea rows={3} maxLength={4000} className="font-normal" value={line}
              onChange={e => change({ guidance: guidance.map((value,j) => i === j ? e.target.value : value) })} />
          </label>
        ))}
        <Button size="sm" variant="outline" disabled={guidance.length >= 60} onClick={() => change({ guidance: [...guidance, ""] })}>Add a point</Button>
        <Button size="sm" variant="outline" disabled={levels.length >= 20} onClick={() => change({
          levels: [{ level: "Level " + nextLevel, marks: levels.length ? "" : part.marks > 1 ? "1–" + part.marks : "1", descriptor: "" }, ...levels],
        })}>Add a level</Button>
        {levels.map((level,i) => (
          <div className="grid gap-2 border-t border-line pt-3" key={i}>
            <label className="flex items-center justify-between gap-2 text-sm font-semibold">
              {level.level} marks
              <Input className="max-w-24 font-normal" maxLength={40} value={level.marks} onChange={e => updateLevel(i, { marks: e.target.value })} />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              {level.level} descriptor
              <Textarea rows={4} maxLength={4000} className="font-normal" value={level.descriptor} onChange={e => updateLevel(i, { descriptor: e.target.value })} />
            </label>
            <Button variant="ghost" size="sm" onClick={() => change({ levels: levels.filter((_,j) => j !== i) })}>Remove {level.level}</Button>
          </div>
        ))}
      </div>
    </details>
  );
}

export function QuestionFields({ draft, onChange, children }: Props) {
  return (
    <>
      {children}
      <label className="grid gap-1.5 text-sm font-semibold">
        Introduction
        <Textarea rows={2} maxLength={6000} value={draft.stem ?? ""} placeholder="Optional. Printed before the first part." onChange={e => onChange({ ...draft, stem: e.target.value })} className="font-normal" />
      </label>
      {draft.parts.map((part, index) => {
        const change = (patch: Partial<PartDraft>) => onChange({
          ...draft, parts: draft.parts.map((p,i) => i === index ? { ...p, ...patch } : p),
        });
        const problem = markProblem(part);
        return (
          <fieldset key={part.label} className="m-0 grid min-w-0 gap-3 border-0 p-0 border-t border-line pt-4">
            <legend className="sr-only">Part {part.label}</legend>
            <label className="grid gap-1.5 text-sm font-semibold">
              Wording {part.label}
              <Textarea rows={3} maxLength={2000} value={part.text} onChange={e => change({ text: e.target.value })} className="font-normal" />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="grid gap-1 text-sm font-semibold">
                Marks <span className="sr-only">for part {part.label}</span>
                <Input type="number" inputMode="numeric" min={1} max={160} value={Number.isFinite(part.marks) ? part.marks : ""}
                  onChange={e => change({ marks: e.target.valueAsNumber })} />
              </label>
              <label className="grid gap-1 text-sm font-semibold">
                Answer lines <span className="sr-only">for part {part.label}</span>
                <Input type="number" inputMode="numeric" min={0} max={60} value={Number.isFinite(part.answerLines) ? part.answerLines : ""}
                  onChange={e => change({ answerLines: e.target.valueAsNumber })} />
              </label>
            </div>
            {problem && <Notice>{problem}</Notice>}
            <SchemeFields part={part} change={change} />
          </fieldset>
        );
      })}
      <label className="grid gap-1.5 border-t border-line pt-4 text-sm font-semibold">
        Model answer
        <Textarea rows={6} maxLength={16000} value={draft.modelAnswer} onChange={e => onChange({ ...draft, modelAnswer: e.target.value })} className="font-normal" />
      </label>
      <p className="m-0 text-[13px] text-text-3">Editing is free. Leave out pupil details. Check any calculations you change.</p>
    </>
  );
}
