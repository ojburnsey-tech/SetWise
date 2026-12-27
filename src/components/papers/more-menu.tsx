"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function MoreMenu({ groups, actions = [] }: { groups: { href: string; label: string; phone?: boolean }[][]; actions?: { label: string; run: () => void }[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        type="button"
        aria-label="More for this paper"
        aria-expanded={open}
        aria-controls="paper-more"
        onClick={() => setOpen((o) => !o)}
        className="sw-press flex size-10 items-center justify-center rounded-full bg-[rgb(21_23_28/0.06)] hover:bg-[rgb(21_23_28/0.1)]"
      >
        <svg width="18" height="4" viewBox="0 0 18 4" fill="currentColor" aria-hidden="true">
          <circle cx="2" cy="2" r="1.7" />
          <circle cx="9" cy="2" r="1.7" />
          <circle cx="16" cy="2" r="1.7" />
        </svg>
      </button>
      {open ? (
        <nav id="paper-more" aria-label="More for this paper" className="sw-pop absolute top-12 right-0 w-64 rounded-[18px] bg-white p-1.5 shadow-[0_0_0_0.5px_rgb(21_23_28/0.14),0_16px_40px_rgb(20_30_60/0.22)]" style={{ ["--sw-origin" as string]: "top right" }}>
          {actions.length ? (
            <ul className="m-0 mb-1.5 list-none border-b border-line p-0 pb-1.5">
              {actions.map((action) => (
                <li key={action.label}>
                  <button type="button" onClick={() => { setOpen(false); action.run(); }} className="block w-full rounded-xl px-3 py-2.5 text-left text-[15px] text-text hover:bg-ink-soft">{action.label}</button>
                </li>
              ))}
            </ul>
          ) : null}
          {groups.map((links, i) => (
            <ul key={i} className="m-0 list-none border-line p-0 not-first:mt-1.5 not-first:border-t not-first:pt-1.5">
              {links.map((l) => (
                <li key={l.href} className={l.phone ? "sm:hidden" : undefined}>
                  <Link href={l.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-[15px] text-text no-underline hover:bg-ink-soft">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
