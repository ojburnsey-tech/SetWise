"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { rubber, spring, tracker } from "@/lib/motion";

export type DrawerUnit = { title: string; topics: string[] };

type Props = { colour: string; units: DrawerUnit[]; taught: string[]; onToggle: (topic: string, on: boolean) => void; onLift: (amount: number) => void };

export function TopicsDrawer({ colour, units, taught, onToggle, onLift }: Props) {
  const box = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const at = useRef(0);
  const stop = useRef(() => {});
  const drag = useRef<{ y: number; from: number; live: boolean; speed: ReturnType<typeof tracker> } | null>(null);
  const dragged = useRef(false);
  const [open, setOpen] = useState(false);
  const topics = units.flatMap((u) => u.topics);
  const covered = topics.filter((t) => taught.includes(t)).length;

  const travel = useCallback(() => {
    const el = box.current;
    if (!el) return 1;
    return Math.max(1, el.offsetHeight - (parseFloat(getComputedStyle(el).getPropertyValue("--peek")) || 84));
  }, []);

  const place = useCallback((lift: number) => {
    at.current = lift;
    const el = box.current;
    if (!el) return;
    el.style.transform = `translate3d(0, ${(1 - lift) * travel()}px, 0)`;
    if (list.current) list.current.style.opacity = String(Math.max(0, Math.min(1, lift * 3)));
    onLift(Math.max(0, Math.min(1, lift)));
  }, [onLift, travel]);

  useLayoutEffect(() => {
    const refit = () => place(Math.round(at.current));
    refit();
    const fit = new ResizeObserver(refit);
    if (box.current) fit.observe(box.current);
    return () => {
      stop.current();
      fit.disconnect();
    };
  }, [place]);

  const move = useCallback((next: boolean, velocity = 0) => {
    stop.current();
    setOpen(next);
    stop.current = spring(at.current, next ? 1 : 0, place, { velocity, response: 0.34, damping: velocity ? 0.82 : 1 });
  }, [place]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") move(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, move]);

  function release() {
    const d = drag.current;
    drag.current = null;
    if (!d?.live) return;
    dragged.current = true;
    setTimeout(() => (dragged.current = false), 0);
    const v = d.speed.velocity();
    move(at.current + v * 0.2 > 0.5, v);
  }

  return (
    <>
    {open ? <div aria-hidden="true" onPointerDown={() => move(false)} className="pointer-events-auto absolute inset-0" /> : null}
    <section
      ref={box}
      aria-label="Topics taught"
      style={{ transform: "translate3d(0, calc(100% - var(--peek)), 0)" }}
      className="pointer-events-auto absolute inset-x-3 bottom-0 flex max-h-[min(72dvh,620px)] min-h-[260px] flex-col rounded-t-[20px] bg-[#fafbfc] text-text shadow-[0_-8px_40px_rgb(0_0_0/0.24)] will-change-transform md:inset-x-(--edge)"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="topics-taught"
        onClick={() => {
          if (!dragged.current) move(!open);
        }}
        onPointerDown={(e) => {
          if (e.button) return;
          stop.current();
          drag.current = { y: e.clientY, from: at.current, live: false, speed: tracker() };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const pulled = d.y - e.clientY;
          if (!d.live) {
            if (Math.abs(pulled) < 8) return;
            d.live = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          const raw = d.from + pulled / travel();
          const next = raw > 1 ? 1 + rubber(raw - 1, 0.2) : raw < 0 ? rubber(raw, 0.2) : raw;
          d.speed.add(next);
          place(next);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        className="flex h-[84px] shrink-0 cursor-grab touch-none flex-col items-center px-5 pt-2 text-left active:cursor-grabbing sm:px-7"
      >
        <span aria-hidden="true" className="mb-2.5 h-[5px] w-[38px] shrink-0 rounded-full bg-black/25" />
        <span className="flex w-full items-center gap-5 sm:gap-7">
          <span className="shrink-0 text-[16px] leading-tight font-bold">
            Topics taught
            <span className="block text-sm font-normal text-text-2">
              {covered} of {topics.length}
            </span>
          </span>
          <span aria-hidden="true" className="flex h-6 min-w-0 flex-1 gap-[2px] overflow-hidden rounded-[4px] sm:gap-[3px]">
            {topics.map((t, i) => (
              <span key={i} className="min-w-0 flex-1 rounded-[2px] transition-colors" style={{ background: taught.includes(t) ? colour : "rgb(21 23 28 / 0.13)" }} />
            ))}
          </span>
        </span>
      </button>
      <div ref={list} id="topics-taught" inert={!open} className="grid min-h-0 flex-1 content-start gap-x-10 gap-y-6 overflow-y-auto px-5 pt-2 pb-28 sm:px-7 md:grid-cols-2 md:pb-8">
        {units.map((u) => (
          <div key={u.title}>
            <h2 className="m-0 mb-2.5 text-[15px] font-bold">{u.title}</h2>
            <div className="flex flex-wrap gap-2">
              {u.topics.map((t) => {
                const on = taught.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onToggle(t, !on)}
                    className="sw-press min-h-9 rounded-[18px] px-3.5 py-1.5 text-left text-sm font-medium"
                    style={on ? { background: colour, color: "#fff" } : { background: "rgb(21 23 28 / 0.07)" }}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
    </>
  );
}
