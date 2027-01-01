"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CaseStudyView, QuestionView } from "@/components/papers/paper-view";
import { Button } from "@/components/ui/button";
import { calm } from "@/lib/motion";
import { splitCredit } from "@/lib/papers/credit";
import { caseStudyFor, type MarkPoint, type PaperContent } from "@/lib/papers/types";

const SIZES = [1, 1.25, 1.5, 1.8, 2.2, 2.7];

function Answer({ point }: { point: MarkPoint }) {
  const lines = point.guidance.filter((line) => line.trim()).map((line) => splitCredit(line));
  const wanted = lines.filter((line) => !line.denied);
  const denied = lines.filter((line) => line.denied);
  return (
    <div data-answer className="sw-pop my-1 grid gap-2 rounded-xl bg-[#eaf5ee] px-4 py-3" style={{ ["--sw-origin" as string]: "top left" }}>
      <p className="m-0 text-[13px] font-bold text-[#14532d]">Answer{point.label ? ` ${point.label}` : ""}</p>
      {wanted.map((line, i) => (
        <p key={i} className="m-0 flex gap-3 whitespace-pre-line"><span className="flex-1">{line.text}</span>{line.marks ? <b>[{line.marks}]</b> : null}</p>
      ))}
      {point.levels?.map((level) => (
        <p key={level.level} className="m-0 whitespace-pre-line"><b>{/^level/i.test(level.level) ? level.level : `Level ${level.level}`} ({level.marks}).</b> {level.descriptor}</p>
      ))}
      {denied.length ? (
        <div className="mt-1 rounded-lg bg-[#fdecea] px-3 py-2">
          <p className="m-0 text-[13px] font-bold text-danger-ink">Watch out</p>
          {denied.map((line, i) => <p key={i} className="m-0 whitespace-pre-line">{line.text}</p>)}
        </div>
      ) : null}
    </div>
  );
}

export function Board({ back, content, held, onClose }: { back: string; content: PaperContent; held: boolean; onClose?: () => void }) {
  const [at, setAt] = useState(0);
  const [size, setSize] = useState(2);
  const [shown, setShown] = useState<Record<number, number>>({});
  const [reading, setReading] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const q = content.questions[at];
  const source = content.caseStudies[caseStudyFor(content, q)];
  const answered = q.parts.filter((part) => q.markScheme.some((point) => point.label === part.label));
  const open = shown[q.number] ?? 0;
  const next = answered[open];
  const steps = answered.length + (q.modelAnswer ? 1 : 0);

  const go = useCallback((to: number) => {
    if (to < 0 || to >= content.questions.length) return;
    setAt(to);
    setReading(false);
    page.current?.scrollTo({ top: 0 });
  }, [content.questions.length]);
  const reveal = useCallback((count: number) => {
    setShown((old) => ({ ...old, [q.number]: count }));
    if (count) requestAnimationFrame(() => [...page.current?.querySelectorAll("[data-answer]") ?? []].at(-1)?.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" }));
  }, [q.number]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return;
      const press = event.key;
      if (press === "ArrowRight" || press === "PageDown") go(at + 1);
      else if (press === "ArrowLeft" || press === "PageUp") go(at - 1);
      else if (press === " " && !(event.target as HTMLElement).closest("button, a") && open < steps) reveal(open + 1);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [at, go, open, steps, reveal]);

  useEffect(() => {
    page.current?.focus({ preventScroll: true });
    if (window.innerWidth < 640) queueMicrotask(() => setSize(0));
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = overflow; };
  }, []);

  const close = "sw-press inline-flex h-11 items-center rounded-full bg-[rgb(21_23_28/0.06)] px-4 text-sm font-semibold text-text no-underline";
  const round = "sw-press grid h-11 min-w-11 place-items-center rounded-full bg-[rgb(21_23_28/0.06)] px-3 font-semibold hover:bg-[rgb(21_23_28/0.1)] disabled:opacity-35";
  return (
    <section aria-label="Paper on the board" className="fixed inset-0 z-[60] flex flex-col bg-white pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-text">
      <header className="flex shrink-0 items-center gap-2 border-b border-line px-3 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 sm:px-6">
        {onClose ? <button type="button" onClick={onClose} className={close}>Close</button> : <Link href={back} className={close}>Close</Link>}
        <h1 className="m-0 min-w-0 flex-1 truncate text-center text-[15px] font-semibold">{content.title}</h1>
        <button type="button" aria-label="Smaller text" disabled={size === 0} onClick={() => setSize(size - 1)} className={round}><span className="text-sm">A−</span></button>
        <button type="button" aria-label="Bigger text" disabled={size === SIZES.length - 1} onClick={() => setSize(size + 1)} className={round}><span className="text-lg">A+</span></button>
      </header>
      <div ref={page} tabIndex={0} role="group" aria-label={`Question ${q.number}`} className="min-h-0 flex-1 overflow-auto overscroll-contain outline-none">
        <div className="mx-auto max-w-[1240px] px-4 py-6 sm:px-10 sm:py-8">
          <div style={{ zoom: SIZES[size] }} className="text-[15px] leading-[1.5] [overflow-wrap:anywhere]">
            {reading && source ? <div className="mb-6 rounded-xl bg-[#f4f6fa] px-4 pb-3"><CaseStudyView cs={source} /></div> : null}
            <QuestionView
              key={q.number}
              q={q}
              lines={false}
              answer={(part) => {
                const point = q.markScheme.find((m) => m.label === part.label);
                const order = answered.findIndex((p) => p.label === part.label);
                return point && order >= 0 && order < open ? <Answer point={point} /> : null;
              }}
            />
            {q.modelAnswer && open > answered.length ? (
              <div data-answer className="sw-pop mt-4 rounded-xl bg-[#eaf5ee] px-4 py-3">
                <p className="m-0 mb-1 text-[13px] font-bold text-[#14532d]">Model answer</p>
                <p className="m-0 whitespace-pre-line">{q.modelAnswer}</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <footer className="flex shrink-0 flex-wrap items-center justify-center gap-2 border-t border-line px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:px-6">
        <div className="flex items-center gap-2 sm:mr-auto">
          <button type="button" aria-label="Question before" disabled={at === 0} onClick={() => go(at - 1)} className={round}>←</button>
          <span role="status" className="min-w-28 text-center text-sm font-semibold tabular-nums">Question {at + 1} of {content.questions.length}</span>
          <button type="button" aria-label="Next question" disabled={at === content.questions.length - 1} onClick={() => go(at + 1)} className={round}>→</button>
        </div>
        {source ? <Button type="button" variant="outline" aria-pressed={reading} onClick={() => { setReading(!reading); page.current?.scrollTo({ top: 0 }); }}>{reading ? "Hide the source" : "Show the source"}</Button> : null}
        {open > 0 ? <Button type="button" variant="ghost" onClick={() => reveal(0)}>Hide answers</Button> : null}
        {held ? <span className="text-sm text-text-2">Answers are being kept back for now.</span> : !steps ? <span className="text-sm text-text-2">No answers saved for this question.</span> : (
          <Button type="button" disabled={open >= steps} onClick={() => reveal(open + 1)}>
            {open >= steps ? "All answers shown" : next ? (answered.length > 1 ? `Show the answer to ${next.label}` : "Show the answer") : "Show a model answer"}
          </Button>
        )}
      </footer>
    </section>
  );
}
