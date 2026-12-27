"use client";

import { COMPONENTS, type Circuit } from "@/lib/figures";
import { Add, drop, Pick, Remove, rowClass, swap, TextBox, type Panel } from "./fields";

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const KINDS = COMPONENTS.map((value) => ({ value, label: cap(value) }));
const SUPPLIES = (["cell", "battery", "d.c. supply", "a.c. supply"] as const).map((value) => ({ value, label: cap(value) }));
const PLACES = [{ value: "0", label: "Main loop" }, ...[1, 2, 3].map((n) => ({ value: String(n), label: `Branch ${n}` }))];

export function CircuitFields({ of, change, selected, select }: Panel<Circuit>) {
  const { components } = of;
  const patch = (next: Partial<Circuit>, key = "") => change({ ...of, ...next }, key);
  const move = (i: number, by: number) => {
    const next = [...components];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    select(`component-${i + by}`);
    patch({ components: next });
  };
  return (
    <>
      <TextBox label="Title" max={120} value={of.title} onChange={(title) => patch({ title }, "title")} />
      <div className="grid grid-cols-2 gap-2">
        <Pick label="Power supply" value={of.supply} options={SUPPLIES} onChange={(supply) => patch({ supply: supply as Circuit["supply"] })} />
        <TextBox label="Its label" max={22} value={of.supplyLabel} onChange={(supplyLabel) => patch({ supplyLabel }, "supply")} />
      </div>
      {components.map((c, i) => {
        const id = `component-${i}`;
        const set = (next: Partial<typeof c>, key = "") => patch({ components: swap(components, i, { ...c, ...next }) }, key);
        const arrow = "sw-press h-10 rounded-xl text-sm font-semibold text-ink-hover bg-ink-soft disabled:opacity-30";
        return (
          <div key={i} data-row={id} className={`grid gap-2 border-t border-line pt-3 ${rowClass(selected === id)}`}>
            <div className="grid grid-cols-[1fr_40px] gap-2">
              <Pick hidden label={`Component ${i + 1}`} value={c.kind} options={KINDS} onChange={(kind) => set({ kind: kind as typeof c.kind })} />
              <Remove label={`Remove ${c.kind}`} disabled={components.length < 2} onClick={() => { select(null); patch({ components: drop(components, i) }); }} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <TextBox hidden label={`Label of ${c.kind}`} placeholder="Label" max={22} value={c.label} onFocus={() => select(id)} onChange={(label) => set({ label }, id)} />
              <Pick hidden label={`Where ${c.kind} goes`} value={String(c.branch)} options={PLACES} onChange={(branch) => set({ branch: Number(branch) })} />
            </div>
            <div className="grid grid-cols-[1fr_40px_40px] items-center gap-2">
              <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" className="size-[18px] accent-[var(--color-ink)]" checked={Boolean(c.voltmeter.trim())} onChange={(event) => set({ voltmeter: event.target.checked ? "V" : "" })} />Voltmeter across it</label>
              <button type="button" className={arrow} disabled={!i} aria-label={`Move ${c.kind} earlier`} onClick={() => move(i, -1)}>←</button>
              <button type="button" className={arrow} disabled={i === components.length - 1} aria-label={`Move ${c.kind} later`} onClick={() => move(i, 1)}>→</button>
            </div>
          </div>
        );
      })}
      <Add disabled={components.length >= 9} onClick={() => { select(`component-${components.length}`); patch({ components: [...components, { kind: "resistor", label: "", branch: 0, voltmeter: "" }] }); }}>Add a component</Add>
    </>
  );
}
