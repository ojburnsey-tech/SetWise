"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { GlassMenuSurface } from "@/components/glass/glass-root";

export type PopupOption = { value: string; label: string; hint?: string; disabled?: boolean } | "-";

const EDGE = 12;
const HEADER = 72;

export function Popup({
  label,
  name,
  value: controlled,
  defaultValue,
  options,
  onChange,
  placeholder = "Choose",
  className = "",
  hideLabel = false,
}: {
  label?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  options: PopupOption[];
  onChange?: (v: string) => void;
  placeholder?: string;
  className?: string;
  hideLabel?: boolean;
}) {
  const [inner, setInner] = useState(defaultValue ?? "");
  const value = controlled ?? inner;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const id = useId();
  const items = options.filter((o): o is Exclude<PopupOption, "-"> => o !== "-");
  const current = items.find((o) => o.value === value);

  function openMenu() {
    const i = items.findIndex((o) => o.value === value);
    setActive(i >= 0 ? i : 0);
    setOpen(true);
  }

  useLayoutEffect(() => {
    const menu = list.current?.closest<HTMLElement>("[data-glass-menu]");
    if (!open || !menu || !btn.current) return;
    const { top, bottom, right } = btn.current.getBoundingClientRect();
    const covered = parseFloat(getComputedStyle(list.current!).scrollMarginBottom) || 0;
    const below = window.innerHeight - bottom - covered - EDGE;
    const up = menu.offsetHeight > below && top - HEADER > below;
    const left = menu.getBoundingClientRect().left + menu.offsetWidth > document.documentElement.clientWidth - EDGE && right - menu.offsetWidth > 0;
    if (up) Object.assign(menu.style, { top: "auto", bottom: "100%" });
    if (left) Object.assign(menu.style, { left: "auto", right: "0" });
    menu.style.setProperty("--sw-origin", `${up ? "bottom" : "top"} ${left ? "right" : "left"}`);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const close = (e: MouseEvent) => {
      if (!list.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelector("[data-active]")?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function find(key: string, now: number) {
    const text = (now - typed.current.at < 800 ? typed.current.text : "") + key.toLowerCase();
    typed.current = { text, at: now };
    const i = items.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(text));
    if (i >= 0) setActive(i);
  }

  function choose(v: string) {
    if (controlled === undefined) setInner(v);
    onChange?.(v);
    setOpen(false);
    btn.current?.focus();
  }

  function move(d: number) {
    let i = active;
    for (let n = 0; n < items.length; n++) {
      i = (i + d + items.length) % items.length;
      if (!items[i].disabled) break;
    }
    setActive(i);
  }

  function onKey(e: React.KeyboardEvent) {
    const typing = typed.current.text && e.timeStamp - typed.current.at < 800;
    if (e.key === " " && typing) {
      e.preventDefault();
      find(e.key, e.timeStamp);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      move(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      move(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(items.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const it = items[active];
      if (it && !it.disabled) choose(it.value);
    } else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
      btn.current?.focus();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      find(e.key, e.timeStamp);
    }
  }

  let k = -1;
  return (
    <div className={`relative flex flex-col gap-1.5 ${className}`}>
      {label ? (
        <span id={`${id}-l`} className={hideLabel ? "sr-only" : "text-sm font-semibold"}>
          {label}
        </span>
      ) : null}
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <button
        ref={btn}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={label ? `${id}-l ${id}-b` : undefined}
        id={`${id}-b`}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openMenu();
          }
        }}
        className="sw-press flex h-11 w-full items-center justify-between gap-2 rounded-xl bg-white/85 px-3.5 text-left text-[15px] shadow-[inset_0_0_0_1px_rgb(21_23_28/0.14)]"
      >
        <span className={`min-w-0 truncate ${current ? "" : "text-muted"}`}>{current?.label ?? placeholder}</span>
        <svg width="12" height="16" viewBox="0 0 12 16" aria-hidden="true" className="shrink-0 text-text-3">
          <path d="M3 6l3-3 3 3M3 10l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? (
        <GlassMenuSurface className="sw-pop absolute top-full left-0 z-50 my-1.5 max-w-[min(88vw,640px)] min-w-full rounded-[14px] p-1.5" style={{ ["--sw-origin" as string]: "top left" }}>
          <div
            ref={list}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={label ? `${id}-l` : undefined}
            aria-activedescendant={active >= 0 ? `${id}-o${active}` : undefined}
            onKeyDown={onKey}
            className="max-h-80 overflow-auto outline-none"
          >
            {options.map((o, i) => {
              if (o === "-") return <div key={`s${i}`} role="separator" className="mx-2 my-1 h-px bg-line" />;
              k++;
              const idx = k;
              const on = o.value === value;
              const hot = idx === active;
              return (
                <div
                  key={o.value}
                  id={`${id}-o${idx}`}
                  role="option"
                  data-active={hot || undefined}
                  aria-selected={on}
                  aria-disabled={o.disabled || undefined}
                  onMouseEnter={() => setActive(idx)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => !o.disabled && choose(o.value)}
                  className={`flex cursor-default items-center gap-2 rounded-[9px] py-1.5 pr-3 pl-1.5 text-[14px] select-none sm:whitespace-nowrap ${hot && !o.disabled ? "bg-ink text-white" : o.disabled ? "text-muted" : "text-text"}`}
                >
                  <span aria-hidden="true" className="w-4 text-center text-[13px]">
                    {on ? "✓" : ""}
                  </span>
                  <span className="flex-1">{o.label}</span>
                  {o.hint ? <span className={`text-xs ${hot ? "text-white/80" : "text-muted"}`}>{o.hint}</span> : null}
                </div>
              );
            })}
          </div>
        </GlassMenuSurface>
      ) : null}
    </div>
  );
}
