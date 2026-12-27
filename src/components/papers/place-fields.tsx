import type { ReactNode } from "react";
import { Remove } from "@/components/figures/fields";
import { Button } from "@/components/ui/button";
import { Input, inputClass, Textarea } from "@/components/ui/field";
import type { FrontDraft, SourceDraft } from "@/lib/studio/editing";
import { RichText } from "./rich-text";

const swap = (list: string[], index: number, text: string) => list.map((old, i) => (i === index ? text : old));
const drop = (list: string[], index: number) => list.filter((_, i) => i !== index);

function Lines({ lines, name, max, most, rows, add, rich, onChange }: { lines: string[]; name: string; max: number; most: number; rows: number; add: string; rich?: boolean; onChange: (lines: string[]) => void }) {
  return (
    <>
      {lines.map((line, i) => (
        <div key={i} className="flex items-start gap-1">
          {rich ? <RichText still className="min-w-0 flex-1" look={`${inputClass} h-auto! min-h-20 py-2.5`} label={`${name} ${i + 1}`} max={max} value={line} onChange={(text) => onChange(swap(lines, i, text))} /> : <Textarea rows={rows} maxLength={max} aria-label={`${name} ${i + 1}`} value={line} onChange={(event) => onChange(swap(lines, i, event.target.value))} className="field-sizing-content" />}
          <Remove label={`Remove ${name.toLowerCase()} ${i + 1}`} onClick={() => onChange(drop(lines, i))} />
        </div>
      ))}
      <Button size="sm" variant="outline" disabled={lines.length >= most} onClick={() => onChange([...lines, ""])}>{add}</Button>
    </>
  );
}

const FREE = <p className="m-0 text-[13px] text-text-3">Editing is free. Leave out pupil details.</p>;

export function FrontFields({ draft, onChange }: { draft: FrontDraft; onChange: (draft: FrontDraft) => void }) {
  return (
    <>
      <label className="grid gap-1.5 text-sm font-semibold">
        Title
        <Input maxLength={120} value={draft.title} onChange={(event) => onChange({ ...draft, title: event.target.value })} className="font-normal" />
      </label>
      <p className="m-0 border-t border-line pt-4 text-sm font-semibold">Instructions</p>
      <Lines name="Instruction" lines={draft.instructions} max={400} most={12} rows={2} add="Add an instruction" onChange={(instructions) => onChange({ ...draft, instructions })} />
      {FREE}
    </>
  );
}

export function SourceFields({ draft, onChange, children }: { draft: SourceDraft; onChange: (draft: SourceDraft) => void; children: ReactNode }) {
  return (
    <>
      {children}
      <label className="grid gap-1.5 text-sm font-semibold">
        Title
        <Input maxLength={160} value={draft.title} onChange={(event) => onChange({ ...draft, title: event.target.value })} className="font-normal" />
      </label>
      <p className="m-0 border-t border-line pt-4 text-sm font-semibold">Paragraphs</p>
      <Lines rich name="Paragraph" lines={draft.body} max={8000} most={40} rows={5} add="Add a paragraph" onChange={(body) => onChange({ ...draft, body })} />
      {FREE}
    </>
  );
}
