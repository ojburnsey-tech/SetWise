"use client";

import { tidyAxis } from "@/lib/figures/axes";
import type { Extra, ExtraType } from "@/lib/figures/extras/types";
import { SPECS, type Field } from "@/lib/figures/extras/spec";
import { Button } from "@/components/ui/button";
import { Add, drop, NumberBox, Pick, Remove, Row, rowClass, swap, Switch, TextBox, type Panel } from "./fields";

type Values = Record<string, unknown>;
type List = Extract<Field, { kind: "list" }>;

const SETTINGS = "Settings";
const lists = (type: ExtraType) => SPECS[type].filter((f): f is List => f.kind === "list");
const tabName = (f: List) => ({ rows: "Rows", plots: "Plots", groups: "Rows", spans: "Ranges", things: "Items" })[f.key] ?? f.key.charAt(0).toUpperCase() + f.key.slice(1);
const rest = (type: ExtraType) => SPECS[type].filter((f) => f.kind !== "list");

export const extraTabs = (type: ExtraType) => [...lists(type).map(tabName), SETTINGS];

export function tabOf(type: ExtraType, key: string) {
  const list = lists(type).find((f) => f.key === key);
  return list ? tabName(list) : SETTINGS;
}

function Box({ field, value, onChange, prefix, onFocus }: { field: Field; value: unknown; onChange: (value: unknown) => void; prefix: string; onFocus?: () => void }) {
  switch (field.kind) {
    case "text":
      return <TextBox label={field.label} max={field.max} placeholder={field.hint} value={String(value)} onFocus={onFocus} onChange={onChange} />;
    case "number":
      return <Row label={field.label}><NumberBox label={`${prefix}${field.label}`} value={Number(value)} onFocus={onFocus} onChange={(next) => (next < (field.least ?? -Infinity) || (field.whole && !Number.isInteger(next)) ? undefined : onChange(next))} /></Row>;
    case "pick":
      return <Pick label={field.label} value={String(value)} options={field.options.map(([value, label]) => ({ value, label }))} onChange={onChange} />;
    case "switch":
      return <div className="col-span-full"><Switch label={field.label} on={Boolean(value)} onChange={onChange} /></div>;
    case "box":
      return <label className="flex min-h-10 items-center gap-2 self-end text-sm font-semibold"><input type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} className="size-4.5 accent-ink" />{field.label}</label>;
    case "list":
      return null;
  }
}

function removed(of: Extra, key: string, index: number, list: Values[]): Extra {
  const next = { ...of, [key]: drop(list, index) } as Extra;
  if (next.type !== "boxes" || key !== "boxes") return next;
  const at = index + 1;
  const move = (n: number) => (n > at ? n - 1 : n);
  return { ...next, arrows: next.arrows.filter((a) => a.from !== at && a.to !== at).map((a) => ({ ...a, from: move(a.from), to: move(a.to) })) };
}

const wide = (f: Field, all: Field[]) => (f.kind === "pick" && all.length === 2 && all[0].kind === "text") || (f.kind === "text" && (all.length === 2 || (f.max ?? 40) >= 60 || (all[0] === f && all.length % 2 === 1)));

export function ExtraFields({ of, change, selected, select, tab }: Panel<Extra>) {
  const values = of as unknown as Values;
  const put = (patch: Values, key = "") => change({ ...of, ...patch } as Extra, key);
  const field = lists(of.type).find((f) => tabName(f) === tab);

  if (field) {
    const list = values[field.key] as Values[];
    const on = selected?.startsWith(`${field.key}-`) ? Number(selected.split("-")[1]) : -1;
    return (
      <>
        {field.key === "rows" && of.type === "stem" ? null : <p className="m-0 text-[13px] font-semibold text-text-2">{field.label}</p>}
        {list.map((row, i) => {
          const id = `${field.key}-${i}`;
          const pickRow = () => { if (on !== i) select(id); };
          const set = (key: string, value: unknown) => put({ [field.key]: swap(list, i, { ...row, [key]: value }) }, `${id}-${key}`);
          const joins = of.type === "boxes" && field.key === "arrows";
          const shown = field.item.length === 2 && field.item.every((f) => f.kind !== "pick");
          return (
            <div key={i} data-row={id} className={`flex items-start gap-1 not-first:border-t not-first:border-line not-first:pt-3 ${rowClass(on === i)}`}>
              <div className={`grid min-w-0 flex-1 gap-2 ${shown ? "grid-cols-[1fr_96px]" : "grid-cols-2"}`}>
                {field.item.map((f) => joins && f.kind === "number" ? (
                  <Pick key={f.key} label={f.label} value={String(row[f.key])} options={of.boxes.map((b, n) => ({ value: String(n + 1), label: `${n + 1}. ${b.text.trim() || b.shape}` }))} onChange={(value) => set(f.key, Number(value))} />
                ) : (
                  <div key={f.key} className={!shown && wide(f, field.item) ? "col-span-full" : "min-w-0"}><Box field={f} prefix={`${field.one} ${i + 1}, `} value={row[f.key]} onFocus={pickRow} onChange={(value) => set(f.key, value)} /></div>
                ))}
              </div>
              <Remove label={`Remove ${field.one} ${i + 1}`} disabled={list.length <= field.least} onClick={() => { select(null); change(removed(of, field.key, i, list)); }} />
            </div>
          );
        })}
        <Add disabled={list.length >= field.most} onClick={() => put({ [field.key]: [...list, field.add(list)] })}>{`Add ${/^[aeiou]/.test(field.one) ? "an" : "a"} ${field.one}`}</Add>
      </>
    );
  }

  const scaled = "min" in of && "step" in of && !Number.isInteger(Number(((of.max - of.min) / of.step).toFixed(6)));
  return (
    <>
      <TextBox label="Title" max={120} value={of.title} onChange={(title) => put({ title }, "title")} />
      <div className="grid grid-cols-2 gap-x-2 gap-y-3">
        {rest(of.type).map((f) => {
          if (of.type === "venn" && of.sets === "2" && ["c", "onlyC", "ac", "bc", "abc"].includes(f.key)) return null;
          if (of.type === "solid" && ((["sphere", "hemisphere"].includes(of.shape) && ["high", "deep", "slant"].includes(f.key)) || (of.shape === "cylinder" && ["deep", "slant"].includes(f.key)) || (of.shape === "cone" && f.key === "deep") || (of.shape === "cuboid" && f.key === "slant"))) return null;
          return <div key={f.key} data-row={f.key} className={f.kind === "number" || (of.type === "solid" && f.kind === "text") || (of.type === "pyramid" && ["left", "right"].includes(f.key)) || (of.type === "venn" && ["a", "b"].includes(f.key)) ? "min-w-0" : "col-span-full"}><Box field={f} prefix="" value={values[f.key]} onChange={(value) => put({ [f.key]: value }, f.key)} /></div>;
        })}
      </div>
      {scaled && "min" in of && "step" in of ? <Button size="sm" variant="outline" onClick={() => {
        const { min, max, step } = tidyAxis({ label: "", min: of.min, max: Math.max(of.max, of.min + 1), step: of.step });
        put({ min, max, step });
      }}>Fix the numbers on this scale</Button> : null}
    </>
  );
}
