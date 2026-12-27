"use client";

import Link from "next/link";
import { ViewTransition, useEffect, useRef } from "react";
import { PageThumb } from "@/components/papers/page-thumb";
import { PaperMore, shownTitle, useDesk } from "@/components/papers/desk/desk";
import { dragScroll } from "@/lib/motion";
import type { GridPaper } from "@/lib/papers/types";

const slot = "block w-(--page) no-underline text-white";

export function PaperRail({ papers: all, createHref, createLabel, colour, moreHref }: { papers: GridPaper[]; createHref: string; createLabel: string; colour: string; moreHref: string | null }) {
  const rail = useRef<HTMLUListElement>(null);
  const desk = useDesk();
  const papers = all.filter((p) => !desk.gone.has(p.id));

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    let frame = 0;
    const step = () => {
      const [a, b] = el.children as unknown as HTMLElement[];
      return b ? b.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0") : a.offsetWidth;
    };
    const pile = () => {
      frame = 0;
      const w = step();
      const x = Math.max(0, el.scrollLeft);
      Array.from(el.children).forEach((node, i) => {
        if (!i) return;
        const item = node as HTMLElement;
        const past = x - i * w;
        const deep = Math.max(0, Math.min(3, past / w + 1));
        const under = Math.max(0, deep - 0.25);
        (item.firstElementChild as HTMLElement).style.transform = under ? `translate3d(${-7 * under}px, ${3 * under}px, 0) rotate(${-1.1 * under}deg)` : "";
        const caption = item.querySelector<HTMLElement>("[data-caption]");
        if (caption) caption.style.opacity = String(Math.max(0, Math.min(1, 1 - (past / w + 1) * 1.8)));
      });
    };
    const ask = () => {
      frame ||= requestAnimationFrame(pile);
    };
    const drag = dragScroll(el, (x) => {
      const w = step();
      return Math.max(0, Math.min(el.scrollWidth - el.clientWidth, Math.round(x / w) * w));
    });
    const reveal = (e: FocusEvent) => {
      const i = Array.from(el.children).findIndex((n) => n.contains(e.target as Node));
      const w = step();
      if (i > 0 && el.scrollLeft > (i - 1) * w + 4) el.scrollLeft = (i - 1) * w;
    };
    el.addEventListener("scroll", ask, { passive: true });
    el.addEventListener("focusin", reveal);
    window.addEventListener("resize", ask);
    pile();
    return () => {
      if (frame) cancelAnimationFrame(frame);
      drag.destroy();
      el.removeEventListener("scroll", ask);
      el.removeEventListener("focusin", reveal);
      window.removeEventListener("resize", ask);
    };
  }, [papers.length]);

  return (
    <ul ref={rail} className="no-bar on-colour m-0 flex list-none gap-[30px] overflow-x-auto overscroll-x-contain px-(--edge) pt-4 pb-5">
      <li className="sticky left-0 z-10 shrink-0">
        <Link href={createHref} className={slot} aria-label={createLabel}>
          <span className="page-lift page-thumb flex flex-col items-center justify-center gap-3 bg-white" style={{ color: colour }}>
            <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
              <path d="M22 6v32M6 22h32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <span className="font-sans text-[17px] font-semibold">New paper</span>
          </span>
        </Link>
      </li>
      {papers.map((p) => (
        <li key={p.id} data-paper={p.id} className="sticky left-0 shrink-0" {...desk.bind(p, papers)}>
          <div className="relative">
            <Link href={`/papers/${p.id}`} className={slot}>
              <ViewTransition name={`paper-${p.id}`} share="sheet" default="none">
                <span className="page-lift block">
                  <PageThumb title={p.title} heading={p.heading} preview={p.preview} accent={p.accent} note={p.note} />
                </span>
              </ViewTransition>
              <span data-caption className="mt-3 block">
                <span className="mr-9 line-clamp-1 text-[15px] font-semibold">{shownTitle(p, desk.names)}</span>
                <span className="line-clamp-1 text-sm text-white/85">{p.meta}</span>
              </span>
            </Link>
            <span className="absolute right-0 flex" style={{ top: "calc(var(--page) * 1.414 + 9px)" }}><PaperMore paper={p} list={papers} onColour /></span>
          </div>
        </li>
      ))}
      {moreHref ? (
        <li className="flex w-(--page) shrink-0 items-start pt-[calc(var(--page)*0.6)]">
          <Link href={moreHref} className="mx-auto rounded-full bg-white/16 px-5 py-2.5 font-semibold text-white no-underline hover:bg-white/25">
            See all
          </Link>
        </li>
      ) : null}
    </ul>
  );
}
