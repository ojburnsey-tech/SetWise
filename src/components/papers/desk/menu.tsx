"use client";

import { useEffect, useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

export type MenuItem = { label: string; hint?: string; danger?: boolean; run: () => void };

type Props = { title: string; groups: MenuItem[][]; place: { x: number; y: number; from: HTMLElement | null; keys: boolean }; close: () => void };

const EDGE = 10;

export function PaperMenu({ title, groups, place, close }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });

  useLayoutEffect(() => {
    const menu = box.current!;
    const { offsetWidth: w, offsetHeight: h } = menu;
    const left = Math.max(EDGE, Math.min(place.x, innerWidth - w - EDGE));
    const below = place.y + h + EDGE <= innerHeight;
    const top = below ? place.y : Math.max(EDGE, Math.min(place.y - h, innerHeight - h - EDGE));
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    menu.style.setProperty("--sw-origin", `${place.x - left}px ${place.y - top}px`);
    if (place.keys) menu.querySelector<HTMLElement>("[role=menuitem]")?.focus({ preventScroll: true });
    else menu.focus({ preventScroll: true });
  }, [place]);

  useEffect(() => {
    const outside = (event: Event) => {
      if (!box.current?.contains(event.target as Node)) close();
    };
    const opened = performance.now();
    const from = window.scrollY;
    const scrolled = (event: Event) => {
      const settling = performance.now() - opened < 250 && Math.abs(window.scrollY - from) < 60;
      if (!settling) outside(event);
    };
    const away = () => close();
    window.addEventListener("pointerdown", outside, true);
    window.addEventListener("scroll", scrolled, true);
    window.addEventListener("resize", away);
    window.addEventListener("blur", away);
    return () => {
      window.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("scroll", scrolled, true);
      window.removeEventListener("resize", away);
      window.removeEventListener("blur", away);
    };
  }, [close]);

  function keys(event: KeyboardEvent) {
    const all = [...box.current!.querySelectorAll<HTMLElement>("[role=menuitem]")];
    const at = all.indexOf(document.activeElement as HTMLElement);
    const go = (to: number) => {
      event.preventDefault();
      all[(to + all.length) % all.length]?.focus();
    };
    if (event.key === "ArrowDown") go(at + 1);
    else if (event.key === "ArrowUp") go(at < 0 ? all.length - 1 : at - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(all.length - 1);
    else if (event.key === "Escape" || event.key === "Tab") {
      event.preventDefault();
      event.stopPropagation();
      close();
      place.from?.focus();
    } else if (/^\S$/.test(event.key) && !event.metaKey && !event.ctrlKey) {
      const now = event.timeStamp;
      const text = (now - typed.current.at < 800 ? typed.current.text : "") + event.key.toLowerCase();
      typed.current = { text, at: now };
      const hit = all.findIndex((item) => item.dataset.label!.toLowerCase().startsWith(text));
      if (hit >= 0) go(hit);
    }
  }

  return createPortal(
    <div ref={box} role="menu" aria-label={title} tabIndex={-1} onKeyDown={keys} onContextMenu={(event) => event.preventDefault()}
      className="sw-pop fixed z-[65] max-h-[calc(100dvh-20px)] w-60 overflow-y-auto rounded-[18px] bg-white p-1.5 text-text shadow-[0_0_0_0.5px_rgb(21_23_28/0.14),0_16px_40px_rgb(20_30_60/0.22)] outline-none select-none">
      {groups.map((items, i) => (
        <div key={i} role="group" className="border-line not-first:mt-1.5 not-first:border-t not-first:pt-1.5">
          {items.map((item) => (
            <button key={item.label} type="button" role="menuitem" tabIndex={-1} data-label={item.label}
              onPointerEnter={(event) => event.pointerType === "mouse" && event.currentTarget.focus({ preventScroll: true })}
              onClick={() => {
                close();
                place.from?.focus({ preventScroll: true });
                item.run();
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[15px] outline-none focus:bg-ink-soft active:bg-[rgb(21_23_28/0.1)] ${item.danger ? "text-danger-ink" : ""}`}>
              {item.label}
              {item.hint ? <span aria-hidden="true" className="text-[13px] text-text-3 max-sm:hidden">{item.hint}</span> : null}
            </button>
          ))}
        </div>
      ))}
    </div>,
    document.body,
  );
}
