import { useState } from "react";
import { Pick, Switch, TextBox } from "@/components/figures/fields";
import { Input } from "@/components/ui/field";
import type { PartDraft } from "@/lib/studio/editing";
import { printedSpace, type AnswerSpace } from "@/lib/papers/space";
import { splitOptions } from "@/lib/papers/wording";

const KINDS = [
  { value: "lines", label: "Lines" },
  { value: "box", label: "Empty box" },
  { value: "squares", label: "Squared grid" },
  { value: "axes", label: "Blank axes" },
  { value: "table", label: "Table to fill in" },
  { value: "ticks", label: "Tick boxes" },
];
const CHOICES = "A First answer\nB Second answer\nC Third answer\nD Fourth answer";

const fresh = (kind: string): AnswerSpace | undefined => {
  switch (kind) {
    case "box": return { kind };
    case "squares": return { kind };
    case "axes": return { kind, x: "x", y: "y", cross: false };
    case "table": return { kind, columns: ["", ""], rows: 3 };
  }
};

export function SpaceFields({ part, change }: { part: PartDraft; change: (patch: Partial<PartDraft>) => void }) {
  const { ask, options } = splitOptions(part.text);
  const [choices, setChoices] = useState(CHOICES);
  const space = printedSpace(part);
  const kind = options.length ? "ticks" : space?.kind ?? "lines";
  const hidden = <span className="sr-only">for part {part.label}</span>;

  function choose(next: string) {
    if (next === kind) return;
    let { text } = part;
    if (kind === "ticks") {
      setChoices(text.split("\n").filter((line) => line.trim()).slice(-options.length).join("\n"));
      text = ask;
    }
    if (next === "ticks") text = `${text.trimEnd() || "Tick one box."}\n${choices}`;
    const made = fresh(next);
    change({ text, space: made, ...(made && made.kind !== "table" && part.answerLines < 6 ? { answerLines: 10 } : {}) });
  }

  const set = (next: AnswerSpace) => change({ space: next });
  const size = (label: string, least: number, most: number) => (
    <label className="grid gap-1 text-sm font-semibold">
      <span>{label} {hidden}</span>
      <Input type="number" inputMode="numeric" min={least} max={most} value={Number.isFinite(part.answerLines) ? part.answerLines : ""} onChange={(event) => change({ answerLines: event.target.valueAsNumber })} />
    </label>
  );
  return (
    <div className="grid gap-2.5">
      <div className="grid grid-cols-2 gap-2">
        <Pick label="Pupils answer on" value={kind} options={KINDS} onChange={choose} />
        {kind === "lines" ? size("Answer lines", 0, 60) : null}
        {space && space.kind !== "table" ? size("Height in lines", 4, 20) : null}
        {space?.kind === "table" ? (
          <label className="grid gap-1 text-sm font-semibold">
            <span>Empty rows {hidden}</span>
            <Input type="number" inputMode="numeric" min={1} max={15} value={space.rows} onChange={(event) => set({ ...space, rows: Math.max(1, Math.min(15, Math.round(event.target.valueAsNumber) || 1)) })} />
          </label>
        ) : null}
      </div>
      {kind === "ticks" ? <p className="m-0 text-[13px] text-text-2">Change the choices in the wording above. Keep each one on its own line, starting A, B, C.</p> : null}
      {space?.kind === "axes" ? (
        <>
          <div className="grid grid-cols-2 gap-2">
            <TextBox label="Across" value={space.x} onChange={(x) => set({ ...space, x })} />
            <TextBox label="Up" value={space.y} onChange={(y) => set({ ...space, y })} />
          </div>
          <Switch label="Show negative values" on={space.cross} onChange={(cross) => set({ ...space, cross })} />
        </>
      ) : null}
      {space?.kind === "table" ? (
        <>
          <Pick label="Columns" value={String(space.columns.length)} options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: String(n) }))} onChange={(n) => set({ ...space, columns: Array.from({ length: Number(n) }, (_, i) => space.columns[i] ?? "") })} />
          {space.columns.map((name, i) => <TextBox key={i} hidden label={`Heading of column ${i + 1}`} placeholder={`Heading ${i + 1}, optional`} max={60} value={name} onChange={(next) => set({ ...space, columns: space.columns.map((old, k) => (k === i ? next : old)) })} />)}
        </>
      ) : null}
    </div>
  );
}
