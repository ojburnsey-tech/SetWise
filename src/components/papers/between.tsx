"use client";

import { useEffect, useRef, useState, type PointerEvent as Press } from "react";
import { spring, tracker } from "@/lib/motion";

const plus = <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;

export function Between({ before, starts, disabled, onAdd, onStart, onMove }: {
  before: number;
  starts: boolean;
  disabled: boolean;
  onAdd: (from: HTMLButtonElement) => void;
  onStart: (on: boolean) => void;
  onMove: (to: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const stop = useRef(() => {});

  useEffect(() => {
    if (!open) return;
    const abort = new AbortController();
    window.addEventListener("pointerdown", (event) => { if (!box.current?.contains(event.target as Node)) setOpen(false); }, { signal: abort.signal });
    window.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }, { signal: abort.signal });
    return () => abort.abort();
  }, [open]);

  useEffect(() => () => stop.current(), []);

  function drag(event: Press<HTMLButtonElement>) {
    if (disabled || event.button !== 0) return;
    const el = line.current!;
    stop.current();
    const gaps = [...document.querySelectorAll<HTMLElement>("[data-gap]")].filter((gap) => gap === box.current || !gap.dataset.starts)
      .map((gap) => ({ gap, number: Number(gap.dataset.gap), at: gap.getBoundingClientRect().top + window.scrollY + gap.offsetHeight / 2 }));
    const home = gaps.find(({ gap }) => gap === box.current)!;
    const start = event.pageY;
    const speed = tracker();
    const abort = new AbortController();
    let near = home;
    let live = false;
    const move = (dy: number) => { el.style.transform = `translateY(${dy}px)`; };
    const mark = (on: boolean) => { near.gap.toggleAttribute("data-near", on); };
    const end = (keep: boolean) => {
      abort.abort();
      mark(false);
      if (!live) return;
      const goal = keep ? near : home;
      stop.current = spring(Number(el.style.transform.match(/-?[\d.]+/)?.[0] ?? 0), goal.at - home.at, move, {
        velocity: speed.velocity(),
        response: 0.3,
        done: () => {
          box.current?.style.removeProperty("z-index");
          if (goal === home) return;
          onMove(goal.number);
          window.setTimeout(() => move(0), 1200);
        },
      });
    };
    stop.current = () => abort.abort();
    window.addEventListener("pointermove", (now) => {
      if (!live && Math.abs(now.pageY - start) < 5) return;
      live = true;
      home.gap.style.zIndex = "30";
      move(now.pageY - start);
      speed.add(now.pageY);
      const at = home.at + now.pageY - start;
      mark(false);
      near = gaps.reduce((best, gap) => (Math.abs(gap.at - at) < Math.abs(best.at - at) ? gap : best));
      mark(true);
    }, { signal: abort.signal });
    window.addEventListener("pointerup", () => end(true), { signal: abort.signal });
    window.addEventListener("pointercancel", () => end(false), { signal: abort.signal });
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  const item = "block w-full rounded-xl px-3 py-2.5 text-left text-[15px] hover:bg-ink-soft disabled:opacity-40";
  return (
    <div ref={box} data-gap={before} data-starts={starts || undefined} className="group/gap pointer-events-none relative z-1 -mx-3 flex min-h-7 items-center justify-center rounded-lg font-sans data-near:bg-[#dfe6f6] sm:-mx-6">
      <span aria-hidden="true" className="pointer-events-auto absolute inset-y-0 left-1/2 w-72 max-w-[60%] -translate-x-1/2" />
      {starts ? (
        <div ref={line} className="relative flex w-full items-center gap-2 py-1.5">
          <span aria-hidden="true" className="h-0 flex-1 border-t-2 border-dashed border-ink" />
          <button
            type="button"
            disabled={disabled}
            aria-label={`Question ${before} starts a new page. Drag, or use the up and down arrow keys, to move the page break.`}
            onPointerDown={drag}
            onKeyDown={(event) => {
              const by = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
              if (!by) return;
              event.preventDefault();
              onMove(before + by);
            }}
            className="sw-press pointer-events-auto flex h-8 cursor-grab touch-none items-center gap-1.5 rounded-full bg-ink px-3.5 text-[13px] font-semibold text-white active:cursor-grabbing"
          >
            <span aria-hidden="true">↕</span> New page
          </button>
          <button type="button" disabled={disabled} aria-label={`Remove the page break before question ${before}`} onClick={() => onStart(false)} className="sw-press pointer-events-auto relative grid size-8 place-items-center rounded-full bg-white text-text-2 shadow-[0_0_0_1px_rgb(21_23_28/0.14)]">
            <svg width="11" height="11" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
          <span aria-hidden="true" className="h-0 flex-1 border-t-2 border-dashed border-ink" />
        </div>
      ) : (
        <button
          ref={button}
          type="button"
          disabled={disabled}
          aria-label={`Add something before question ${before}`}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="sw-press pointer-events-auto relative grid size-7 place-items-center rounded-full bg-white text-ink-hover shadow-[0_0_0_1px_rgb(35_67_154/0.24)] transition-opacity hover:bg-ink-soft focus-visible:opacity-100 aria-expanded:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover/gap:opacity-100"
        >
          {plus}
        </button>
      )}
      {open && !starts ? (
        <div className="sw-pop pointer-events-auto absolute top-[calc(100%+4px)] left-1/2 z-30 w-60 -translate-x-1/2 rounded-[18px] bg-white p-1.5 shadow-[0_0_0_0.5px_rgb(21_23_28/0.14),0_16px_40px_rgb(20_30_60/0.22)]" style={{ ["--sw-origin" as string]: "top center" }}>
          <button type="button" className={item} onClick={() => { setOpen(false); onAdd(button.current!); }}>Add a question here</button>
          <button type="button" className={item} onClick={() => { setOpen(false); onStart(true); }}>Start a new page here</button>
        </div>
      ) : null}
    </div>
  );
}
