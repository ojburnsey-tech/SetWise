"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

const read = (text: string) => {
  const plain = text.trim().replace(/−/g, "-").replace(/[, ](?=\d{3})/g, "");
  return /^-?(?:\d+\.?\d*|\.\d+)$/.test(plain) ? Number(plain) : NaN;
};

export function NumberBox({ value, onChange, label, className = "", onFocus }: { value: number; onChange: (value: number) => void; label: string; className?: string; onFocus?: () => void }) {
  const [text, setText] = useState(String(value));
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    if (read(text) !== value) setText(String(value));
  }
  const bad = Number.isNaN(read(text));
  return (
    <Input
      inputMode="text"
      aria-label={label}
      aria-invalid={bad || undefined}
      value={text}
      onFocus={(event) => {
        event.currentTarget.select();
        onFocus?.();
      }}
      onBlur={() => { if (bad) setText(String(value)); }}
      onChange={(event) => {
        setText(event.target.value);
        const next = read(event.target.value);
        if (Number.isFinite(next) && Math.abs(next) <= 1e12 && next !== value) onChange(next);
      }}
      className={`h-10! min-w-0 px-2.5! tabular-nums ${bad ? "shadow-[inset_0_0_0_2px_#b42318]!" : ""} ${className}`}
    />
  );
}

export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid min-w-0 gap-1 text-sm font-semibold">
      {label}
      {children}
    </label>
  );
}

export function TextBox({ value, onChange, label, hidden, max = 40, placeholder, onFocus }: { value: string; onChange: (value: string) => void; label: string; hidden?: boolean; max?: number; placeholder?: string; onFocus?: () => void }) {
  const input = <Input value={value} maxLength={max} placeholder={placeholder} aria-label={hidden ? label : undefined} onFocus={onFocus} onChange={(event) => onChange(event.target.value)} className="h-10! min-w-0 px-2.5! font-normal" />;
  return hidden ? input : <Row label={label}>{input}</Row>;
}

export function Pick({ value, onChange, label, options, hidden }: { value: string; onChange: (value: string) => void; label: string; options: { value: string; label: string }[]; hidden?: boolean }) {
  const select = (
    <select value={value} aria-label={hidden ? label : undefined} onChange={(event) => onChange(event.target.value)} className="h-10 w-full min-w-0 rounded-xl border-0 bg-white px-2 text-[15px] font-normal shadow-[inset_0_0_0_1px_rgb(21_23_28/0.14)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-ink)]">
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
  return hidden ? select : <Row label={label}>{select}</Row>;
}

export function Switch({ on, onChange, label, note }: { on: boolean; onChange: (on: boolean) => void; label: string; note?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-sm font-semibold">
      <span>
        {label}
        {note ? <span className="block text-[13px] font-normal text-text-2">{note}</span> : null}
      </span>
      <span aria-hidden="true" className={`relative h-[26px] w-11 shrink-0 rounded-full transition-colors duration-200 ${on ? "bg-ink" : "bg-[rgb(21_23_28/0.18)]"}`}>
        <span className={`absolute top-[3px] left-[3px] size-5 rounded-full bg-white shadow-[0_1px_3px_rgb(20_30_60/0.3)] transition-transform duration-200 motion-reduce:transition-none ${on ? "translate-x-[18px]" : ""}`} />
      </span>
    </button>
  );
}

export function Remove({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className="sw-press grid size-10 shrink-0 place-items-center rounded-xl text-text-2 hover:bg-[rgb(21_23_28/0.06)] disabled:opacity-30">
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
    </button>
  );
}

export function Add({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return <Button size="sm" variant="quiet" className="w-full" disabled={disabled} onClick={onClick}>{children}</Button>;
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="m-0 grid min-w-0 gap-2.5 border-0 p-0 not-first:border-t not-first:border-line not-first:pt-4">
      <legend className="mb-2 p-0 text-[15px] font-[650]">{title}</legend>
      {children}
    </fieldset>
  );
}

export const swap = <T,>(list: T[], index: number, item: T) => list.map((old, i) => (i === index ? item : old));
export const drop = <T,>(list: T[], index: number) => list.filter((_, i) => i !== index);

export type Panel<T> = {
  of: T;
  change: (next: T, key?: string) => void;
  selected: string | null;
  select: (id: string | null) => void;
  tab: string;
};

export const rowClass = (on: boolean) => `rounded-xl p-1 transition-colors ${on ? "bg-ink-soft shadow-[inset_0_0_0_1.5px_#23439a]" : ""}`;
