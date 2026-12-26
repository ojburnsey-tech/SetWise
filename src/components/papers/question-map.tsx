"use client";

import { useEffect, useRef } from "react";
import { partTotal, type Question } from "@/lib/papers/types";

export function QuestionMap({ questions, colour, onJump }: { questions: Question[]; colour: string; onJump: (n: number) => void }) {
  const box = useRef<HTMLElement>(null);
  const total = questions.reduce((a, q) => a + partTotal(q), 0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      if (!el.offsetHeight) return;
      const room = document.documentElement.scrollHeight - innerHeight;
      const line = innerHeight * (0.6 + 0.4 * (room > 0 ? Math.min(1, window.scrollY / room) : 1));
      let seen = 0;
      for (const q of questions) {
        const block = document.getElementById(`question-${q.number}`);
        const bar = el.querySelector<HTMLElement>(`[data-fill="${q.number}"]`);
        if (!block || !bar) continue;
        const r = block.getBoundingClientRect();
        const f = Math.max(0, Math.min(1, (line - r.top) / r.height));
        bar.style.transform = `scaleY(${f})`;
        if (f > 0.5) seen += partTotal(q);
      }
      const count = el.querySelector("[data-seen]");
      if (count) count.textContent = String(seen);
    };
    const ask = () => {
      frame ||= requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [questions]);
  return (
    <nav ref={box} aria-label="Questions" className="sticky top-28 ml-auto flex h-[min(520px,calc(100dvh-11rem))] w-24 flex-col gap-[5px]">
      {questions.map((q) => (
        <button
          key={q.number}
          type="button"
          onClick={() => onJump(q.number)}
          aria-label={`Go to question ${q.number}, ${partTotal(q)} mark${partTotal(q) === 1 ? "" : "s"}`}
          className="group flex min-h-3 items-center gap-2.5 rounded-md text-[13px] tabular-nums"
          style={{ flex: `${partTotal(q)} 1 12px` }}
        >
          <span className="w-6 text-right font-semibold">{q.number}</span>
          <span className="relative h-full w-[7px] overflow-hidden rounded-[3px] bg-black/15 group-hover:bg-black/25">
            <span data-fill={q.number} className="absolute inset-0 origin-top" style={{ background: colour, transform: "scaleY(0)" }} />
          </span>
          <span className="text-text-3">{partTotal(q)}</span>
        </button>
      ))}
      <p className="m-0 mt-2 text-[13px] font-semibold whitespace-nowrap">
        <span data-seen>0</span> of {total} marks
      </p>
    </nav>
  );
}
