"use client";

import { useRef } from "react";
import { Textarea } from "@/components/ui/field";
import { Add, drop, Remove, swap, type Panel } from "./fields";

const SIGNS = ["²", "³", "√()", "()/()", "×", "÷", "±", "≤", "≥", "≠", "π", "θ", "°", "→", "∫_a^b", "Σ_(r=1)^n"];

export function EquationFields({ of, change }: Panel<string[]>) {
  const box = useRef<HTMLDivElement>(null);
  const last = useRef({ row: 0, at: 0 });
  const insert = (sign: string) => {
    const { row, at } = last.current;
    const text = of[row] ?? "";
    change(swap(of, row, text.slice(0, at) + sign + text.slice(at)));
    const next = at + (sign.includes("(") ? sign.indexOf("(") + 1 : sign.length);
    last.current = { row, at: next };
    requestAnimationFrame(() => {
      const field = box.current?.querySelectorAll("textarea")[row];
      field?.focus();
      field?.setSelectionRange(next, next);
    });
  };
  return (
    <div ref={box} className="grid gap-4">
      {of.map((line, i) => (
        <div key={i} className="flex items-start gap-1">
          <Textarea rows={2} maxLength={200} aria-label={`Equation ${i + 1}`} value={line} onSelect={(event) => { last.current = { row: i, at: event.currentTarget.selectionStart }; }} onChange={(event) => change(swap(of, i, event.target.value), `equation-${i}`)} />
          <Remove label={`Remove equation ${i + 1}`} disabled={of.length < 2} onClick={() => { last.current = { row: 0, at: 0 }; change(drop(of, i)); }} />
        </div>
      ))}
      <div role="group" aria-label="Insert a sign" className="flex flex-wrap gap-1.5">
        {SIGNS.map((sign) => <button key={sign} type="button" onPointerDown={(event) => event.preventDefault()} onClick={() => insert(sign)} className="sw-press h-10 min-w-10 rounded-xl bg-[rgb(21_23_28/0.06)] px-2.5 text-[15px]">{sign}</button>)}
      </div>
      <p className="m-0 text-[13px] text-text-2">Write a fraction as (top)/(bottom) and a power as x^(2n). SetWise sets them out properly.</p>
      <Add disabled={of.length >= 6} onClick={() => change([...of, "y = "])}>Add an equation</Add>
    </div>
  );
}
