"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PageThumb } from "@/components/papers/page-thumb";
import { PdfPage } from "@/components/papers/preview/pdf-page";
import { usePdf } from "@/components/papers/preview/use-pdf";
import { calm, project, rubber, spring, tracker } from "@/lib/motion";
import type { GridPaper } from "@/lib/papers/types";
import { printPaper } from "@/lib/print-paper";

const source = (id: string) => document.querySelector<HTMLElement>(`[data-paper="${CSS.escape(id)}"] .page-thumb`);
const round = "sw-press flex size-10 shrink-0 items-center justify-center rounded-full bg-[rgb(21_23_28/0.07)] hover:bg-[rgb(21_23_28/0.12)] disabled:opacity-30";

export function QuickLook({ papers, at, go, close }: { papers: GridPaper[]; at: string; go: (id: string) => void; close: () => void }) {
  const index = Math.max(0, papers.findIndex((p) => p.id === at));
  const paper = papers[index];
  const { pages, problem, busy, retry } = usePdf(`/api/papers/${paper.id}/file?format=pdf&preview=1&what=paper`);
  const ready = pages && !busy;
  const sheet = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const move = useRef({ open: 0, x: 0, y: 0 });
  const stops = useRef<Record<string, () => void>>({});
  const closing = useRef(false);
  const latest = useRef(at);
  const back = useRef<HTMLElement | null>(null);
  const [turn, setTurn] = useState<"" | "next" | "prev">("");

  const paint = useCallback(() => {
    const node = sheet.current;
    if (!node || !shade.current) return;
    const { open, x, y } = move.current;
    const thumb = source(latest.current)?.getBoundingClientRect();
    const width = node.offsetWidth;
    const left = (innerWidth - width) / 2;
    const top = node.offsetTop;
    const start = thumb && thumb.width ? { x: thumb.left - left, y: thumb.top - top, s: thumb.width / width } : { x: width * 0.06, y: 40, s: 0.88 };
    const part = 1 - open;
    const small = 1 - Math.min(0.18, Math.max(0, y) / 1600);
    node.style.transform = `translate3d(${start.x * part + x}px, ${start.y * part + y}px, 0) scale(${(start.s + (1 - start.s) * open) * small})`;
    node.style.opacity = String(Math.min(1, thumb ? open * 5 : open * 1.6));
    shade.current.style.opacity = String(Math.max(0, Math.min(1, open)) * (1 - Math.min(0.7, Math.max(0, y) / 500)));
  }, []);

  const drive = useCallback((key: "open" | "x" | "y", to: number, velocity = 0, done?: () => void, response = 0.36, damping = 1) => {
    stops.current[key]?.();
    stops.current[key] = spring(move.current[key], to, (value) => {
      move.current[key] = value;
      paint();
    }, { velocity, response, damping, done });
  }, [paint]);

  const leave = useCallback((velocity = 0) => {
    closing.current = true;
    const thumb = source(latest.current)?.getBoundingClientRect();
    if (thumb && (thumb.bottom < 0 || thumb.top > innerHeight)) source(latest.current)?.scrollIntoView({ block: "center" });
    drive("x", 0);
    drive("y", 0, velocity);
    drive("open", 0, 0, close, 0.32);
  }, [close, drive]);

  useLayoutEffect(() => {
    back.current = document.activeElement as HTMLElement;
    const shell = document.querySelector<HTMLElement>(".app-shell");
    shell?.setAttribute("inert", "");
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    scroller.current?.focus({ preventScroll: true });
    paint();
    if (calm()) {
      sheet.current?.animate([{ opacity: 0 }, { opacity: 1 }], 160);
    }
    drive("open", 1);
    const held = stops.current;
    return () => {
      shell?.removeAttribute("inert");
      document.documentElement.style.overflow = overflow;
      for (const stop of Object.values(held)) stop();
      const link = document.querySelector<HTMLElement>(`[data-paper="${CSS.escape(latest.current)}"] a`);
      (link ?? back.current)?.focus({ preventScroll: true });
    };
  }, [drive, paint]);

  useEffect(() => {
    latest.current = at;
    scroller.current?.scrollTo(0, 0);
  }, [at]);

  const step = useCallback((by: 1 | -1) => {
    const next = papers[index + by];
    if (!next) {
      drive("x", 0, by * -900, undefined, 0.3, 0.8);
      return;
    }
    setTurn(by > 0 ? "next" : "prev");
    go(next.id);
  }, [drive, go, index, papers]);

  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const button = (event.target as HTMLElement).closest?.("a, button");
      if (event.key === "Escape" || (event.key === " " && !button)) leave();
      else if (event.key === "ArrowRight") step(1);
      else if (event.key === "ArrowLeft") step(-1);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [leave, step]);

  useEffect(() => {
    const node = sheet.current;
    const list = scroller.current;
    if (!node || !list) return;
    let abort: AbortController | null = null;
    const down = (event: TouchEvent) => {
      if (event.touches.length !== 1 || (event.target as HTMLElement).closest("button, a")) return abort?.abort();
      const { clientX: x0, clientY: y0 } = event.touches[0];
      const inBar = !list.contains(event.target as Node);
      let way: "" | "x" | "y" = "";
      const speed = tracker();
      const base = { ...move.current };
      if (closing.current) return;
      stops.current.x?.();
      stops.current.y?.();
      abort?.abort();
      abort = new AbortController();
      const { signal } = abort;
      const drag = (m: TouchEvent) => {
        if (m.touches.length !== 1) return;
        const dx = m.touches[0].clientX - x0;
        const dy = m.touches[0].clientY - y0;
        if (!way) {
          if (Math.hypot(dx, dy) < 10) return;
          if (Math.abs(dx) > Math.abs(dy) * 1.2) way = "x";
          else if (dy > 0 && (inBar || list.scrollTop <= 0)) way = "y";
          else return abort?.abort();
        }
        m.preventDefault();
        if (way === "x") {
          const end = dx < 0 ? index === papers.length - 1 : index === 0;
          move.current.x = base.x + (end ? Math.sign(dx) * rubber(Math.abs(dx), innerWidth) : dx);
          speed.add(move.current.x);
        } else {
          move.current.y = base.y + (dy > 0 ? dy : -rubber(-dy, innerHeight));
          speed.add(move.current.y);
        }
        paint();
      };
      const up = () => {
        abort?.abort();
        const v = speed.velocity();
        if (way === "y") {
          if (move.current.y + project(v) > 140) leave(v);
          else drive("y", 0, v);
        }
        if (way === "x") {
          const to = move.current.x + project(v);
          const by = to < -innerWidth * 0.3 ? 1 : to > innerWidth * 0.3 ? -1 : 0;
          if (by && papers[index + by]) {
            drive("x", -by * innerWidth * 1.05, v, () => {
              move.current.x = by * innerWidth * 1.05;
              paint();
              go(papers[index + by].id);
              drive("x", 0, 0, undefined, 0.34);
            }, 0.22);
          } else drive("x", 0, v, undefined, 0.36, 0.85);
        }
      };
      window.addEventListener("touchmove", drag, { signal, passive: false });
      window.addEventListener("touchend", up, { signal });
      window.addEventListener("touchcancel", up, { signal });
    };
    node.addEventListener("touchstart", down, { passive: true });
    return () => {
      node.removeEventListener("touchstart", down);
      if (!document.contains(node)) abort?.abort();
    };
  }, [drive, go, index, leave, paint, papers]);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Quick Look: ${paper.title}`} className="fixed inset-0 z-[62] text-text">
      <div ref={shade} aria-hidden="true" onClick={() => leave()} className="absolute inset-0 bg-[rgb(21_23_28/0.42)] opacity-0 backdrop-blur-[6px]" />
      <div ref={sheet} className="absolute inset-x-0 top-[max(12px,env(safe-area-inset-top))] bottom-[max(12px,env(safe-area-inset-bottom))] mx-auto flex w-[min(760px,calc(100vw-24px),calc((100dvh-24px)*0.86))] min-w-[min(420px,calc(100vw-24px))] origin-top-left flex-col overflow-hidden rounded-[26px] bg-[#e9ebee] shadow-[0_30px_80px_rgb(10_15_30/0.4)] will-change-transform">
        <div className="flex items-center gap-2 bg-white/86 px-3 py-2.5 backdrop-blur-xl">
          <button type="button" className={round} aria-label="Close" onClick={() => leave()}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></svg>
          </button>
          <div className="min-w-0 flex-1 px-1">
            <p className="m-0 truncate text-[15px] leading-tight font-semibold">{paper.title}</p>
            <p role="status" className="m-0 truncate text-[13px] text-text-2">{problem ? "The pages didn't load" : ready ? `${pages.sizes.length} ${pages.sizes.length === 1 ? "page" : "pages"}. ${paper.meta}` : paper.meta}</p>
          </div>
          <button type="button" className={`${round} max-sm:hidden`} aria-label="Previous paper" disabled={!papers[index - 1]} onClick={() => step(-1)}>
            <svg width="9" height="15" viewBox="0 0 8 14" fill="none" aria-hidden="true"><path d="M6.5 1.5L1.5 7l5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className={`${round} max-sm:hidden`} aria-label="Next paper" disabled={!papers[index + 1]} onClick={() => step(1)}>
            <svg width="9" height="15" viewBox="0 0 8 14" fill="none" aria-hidden="true"><path d="M1.5 1.5l5 5.5-5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className="sw-press h-10 rounded-full bg-[rgb(21_23_28/0.07)] px-4 text-sm font-semibold hover:bg-[rgb(21_23_28/0.12)]" onClick={() => void printPaper(paper.id)}>Print</button>
          <Link href={`/papers/${paper.id}`} className="sw-press flex h-10 items-center rounded-full bg-ink px-4 text-sm font-semibold text-white no-underline hover:bg-ink-hover">Open</Link>
        </div>
        <div ref={scroller} tabIndex={0} aria-label="Pages" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 outline-none sm:p-5">
          <div key={paper.id} className={turn ? `sw-turn sw-turn-${turn}` : undefined}>
            {problem ? (
              <div className="grid justify-items-center gap-4 px-6 py-24 text-center">
                <p className="m-0">{problem}</p>
                <button type="button" className={`${round} w-auto! px-5 text-sm font-semibold`} onClick={retry}>Try again</button>
              </div>
            ) : ready ? (
              <div className="grid gap-4">
                {pages.sizes.map((_, i) => <PdfPage key={i} pages={pages} index={i} label={`${paper.title}, page ${i + 1} of ${pages.sizes.length}`} />)}
              </div>
            ) : (
              <div className="animate-pulse motion-reduce:animate-none"><PageThumb title={paper.title} heading={paper.heading} preview={paper.preview} accent={paper.accent} /></div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
