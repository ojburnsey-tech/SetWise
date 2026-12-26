"use client";

import { useState } from "react";

export function Segmented({
  options,
  name,
  value: controlled,
  defaultValue,
  onChange,
  label,
  size = "md",
}: {
  options: { value: string; label: string }[];
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
  label: string;
  size?: "sm" | "md";
}) {
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value ?? "");
  const value = controlled ?? inner;
  return (
    <div role="radiogroup" aria-label={label} className="no-bar flex max-w-full shrink-0 gap-0.5 overflow-x-auto rounded-(--button,13px) bg-[rgb(21_23_28/0.06)] p-[3px]">
      {name ? <input type="hidden" name={name} value={value} /> : null}
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onKeyDown={event => {
              const step = ["ArrowRight","ArrowDown"].includes(event.key) ? 1 : ["ArrowLeft","ArrowUp"].includes(event.key) ? -1 : 0;
              if (!step) return;
              event.preventDefault();
              const buttons = event.currentTarget.parentElement?.querySelectorAll("button");
              const next = buttons?.[(options.indexOf(o)+step+options.length)%options.length];
              next?.focus();
              next?.click();
            }}
            onClick={() => {
              if (controlled === undefined) setInner(o.value);
              onChange?.(o.value);
            }}
            className={`sw-press flex-[1_0_auto] rounded-(--button,10px) whitespace-nowrap ${size === "sm" ? "h-8 px-3.5 text-[13px]" : "h-[38px] px-3 text-sm sm:px-3.5"} ${on ? "bg-white font-semibold shadow-[0_1px_3px_rgb(20_30_60/0.12)]" : "text-text-2"} outline-offset-[-3px]`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
