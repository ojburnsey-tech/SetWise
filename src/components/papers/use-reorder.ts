"use client";

import { useLayoutEffect, useRef, type PointerEvent as Press } from "react";
import { spring, tracker } from "@/lib/motion";

type Drag = { row: HTMLElement; rows: HTMLElement[]; stop: () => void };

const EDGE = 90;

export function useReorder(settled: boolean, place: (from: number, to: number) => void) {
  const drag = useRef<Drag | null>(null);

  function clear() {
    const now = drag.current;
    if (!now) return;
    now.stop();
    for (const row of now.rows) {
      row.style.transition = "none";
      row.style.transform = "";
      row.style.zIndex = "";
      row.classList.remove("sw-lifted");
      requestAnimationFrame(() => { row.style.transition = ""; });
    }
    drag.current = null;
  }

  useLayoutEffect(() => {
    if (settled) clear();
  }, [settled]);

  function grab(event: Press<HTMLElement>, list: HTMLElement | null) {
    if (event.button !== 0 || !list) return;
    clear();
    const handle = event.currentTarget;
    const row = handle.closest<HTMLElement>("[data-row]");
    const rows = [...list.querySelectorAll<HTMLElement>("[data-row]")];
    if (!row || rows.length < 2) return;
    const from = rows.indexOf(row);
    const boxes = rows.map((el) => {
      const box = el.getBoundingClientRect();
      return { top: box.top + window.scrollY, height: box.height, middle: box.top + window.scrollY + box.height / 2 };
    });
    const step = boxes[from].height + (from + 1 < rows.length ? boxes[from + 1].top - boxes[from].top - boxes[from].height : boxes[from].top - boxes[from - 1].top - boxes[from - 1].height);
    const start = event.pageY;
    const speed = tracker();
    const abort = new AbortController();
    let y = event.clientY;
    let to = from;
    let live = false;
    let frame = 0;
    let settle = () => {};
    const shift = (dy: number) => { row.style.transform = `translateY(${dy}px)`; };
    const now = { row, rows, stop: () => { abort.abort(); cancelAnimationFrame(frame); settle(); } };

    const follow = () => {
      const page = y + window.scrollY;
      shift(page - start);
      speed.add(page);
      to = boxes.reduce((n, box, i) => (i !== from && box.middle < page ? n + 1 : n), 0);
      rows.forEach((el, i) => {
        if (i === from) return;
        const order = i < from ? i : i - 1;
        const next = order >= to ? order + 1 : order;
        el.style.transform = next === i ? "" : `translateY(${next > i ? step : -step}px)`;
      });
    };
    const tick = () => {
      const pull = y < EDGE + 60 ? y - EDGE - 60 : y > window.innerHeight - EDGE ? y - window.innerHeight + EDGE : 0;
      if (pull) {
        window.scrollBy({ top: pull / 6, behavior: "instant" });
        follow();
      }
      frame = requestAnimationFrame(tick);
    };
    const finish = (keep: boolean) => {
      abort.abort();
      cancelAnimationFrame(frame);
      if (!live) return;
      const goal = keep ? to : from;
      if (!keep) rows.forEach((el) => { if (el !== row) el.style.transform = ""; });
      const between = rows.slice(Math.min(from, goal), Math.max(from, goal) + 1).reduce((sum, el, i, some) => (el === row ? sum : sum + boxes[rows.indexOf(some[i])].height + step - boxes[from].height), 0);
      const end = goal < from ? -between : between;
      settle = spring(y + window.scrollY - start, end, shift, {
        velocity: keep ? speed.velocity() : 0,
        response: 0.32,
        done: () => {
          if (goal === from) clear();
          else place(from + 1, goal + 1);
        },
      });
    };
    window.addEventListener("pointermove", (move) => {
      y = move.clientY;
      if (!live) {
        if (Math.abs(move.pageY - start) < 6) return;
        live = true;
        drag.current = now;
        row.style.zIndex = "30";
        row.style.transition = "none";
        row.classList.add("sw-lifted");
        rows.forEach((el) => { if (el !== row) el.style.transition = "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)"; });
        frame = requestAnimationFrame(tick);
      }
      follow();
    }, { signal: abort.signal });
    window.addEventListener("pointerup", () => finish(true), { signal: abort.signal });
    window.addEventListener("pointercancel", () => finish(false), { signal: abort.signal });
    window.addEventListener("keydown", (key) => {
      if (key.key !== "Escape") return;
      key.preventDefault();
      key.stopPropagation();
      finish(false);
    }, { signal: abort.signal, capture: true });
    handle.setPointerCapture(event.pointerId);
  }

  return grab;
}
