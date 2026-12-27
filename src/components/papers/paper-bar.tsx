"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

export function PaperBar({ back, backLabel, title, detail, settled = false, crowded = false, nameAs: Name = "h1", children }: { back: string; backLabel: string; title: string; detail: string; settled?: boolean; crowded?: boolean; nameAs?: "h1" | "p"; children?: ReactNode }) {
  const name = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (settled) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const t = Math.max(0, Math.min(1, (window.scrollY - 60) / 50));
      if (name.current) {
        name.current.style.opacity = String(t);
        name.current.style.transform = `translate3d(0, ${10 * (1 - t)}px, 0)`;
      }
      if (line.current) line.current.style.transform = `translate3d(0, ${-10 * (1 - t)}px, 0)`;
    };
    const ask = () => {
      frame ||= requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", ask, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
    };
  }, [settled]);
  return (
    <header className="app-bar-paper sw-navigation sticky top-0 z-40 flex h-16 items-center gap-2 px-3 sm:px-6">
      <div className="flex min-w-0 md:min-w-fit md:flex-1">
        <Link href={back} className="sw-press inline-flex h-10 min-w-0 max-w-44 items-center gap-1.5 rounded-full bg-[rgb(21_23_28/0.06)] pr-4 pl-3 text-sm font-semibold text-text no-underline hover:bg-[rgb(21_23_28/0.1)]">
          <svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true" className="shrink-0">
            <path d="M6.5 1.5L1.5 7l5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="sr-only">Back to </span>
          <span className="truncate max-sm:max-w-14">
            {backLabel === "All papers" ? (
              <>
                <span className="max-sm:sr-only">All papers</span>
                <span aria-hidden="true" className="sm:hidden">
                  Papers
                </span>
              </>
            ) : (
              backLabel
            )}
          </span>
        </Link>
      </div>
      <div className={`hidden min-w-0 max-w-[38%] text-center ${crowded ? "lg:block" : "md:block"}`}>
        <Name ref={name} className="m-0 truncate text-[15px] leading-tight font-semibold">{title}</Name>
        <p ref={line} className="m-0 truncate text-[13px] text-text-3">{detail}</p>
      </div>
      <div className="flex flex-1 items-center justify-end gap-1.5 sm:gap-2">{children}</div>
    </header>
  );
}
