"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { STAGES, type PaperContent, type ProgressState } from "@/lib/papers/types";
import { Notice } from "@/components/ui/field";
import { CaseStudies, PaperHeader, QuestionView } from "./paper-view";

type Status = { status: string; progress: ProgressState | null; draft?: PaperContent | null; error?: string | null };

const PLANNING_MS = 30_000;
const QUESTION_MS = 40_000;

function eased(elapsed: number, typical: number) {
  return 0.9 * (1 - Math.exp(-Math.max(0, elapsed) / typical));
}

function percent(p: ProgressState | null, elapsed: number) {
  if (!p) return 0;
  const weights: Record<string, [number, number]> = {
    reading: [0, 5],
    planning: [5, 25],
    writing: [25, 80],
    marking: [80, 90],
    checking: [90, 96],
    layout: [96, 100],
  };
  const [a, b] = weights[p.stage] ?? [0, 0];
  const frac =
    p.stage === "planning" ? eased(elapsed, PLANNING_MS)
    : p.stage === "writing" && p.total ? Math.min(1, (p.done + (p.done < p.total ? eased(elapsed, QUESTION_MS) : 0)) / p.total)
    : 0;
  return Math.round(a + (b - a) * frac);
}

export function GenerationProgress({ id, initial, title, levelLabel }: { id: string; initial: Status; title: string; levelLabel: string }) {
  const router = useRouter();
  const [s, setS] = useState<Status>(initial);
  const [elapsed, setElapsed] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shown = useRef(initial.draft?.questions.length ?? -1);
  const [trouble, setTrouble] = useState<"signed-out" | "gone" | "slow" | null>(null);
  const [round, setRound] = useState(0);
  const step = useRef({ key: "", at: 0 });

  useEffect(() => {
    let alive = true;
    let misses = 0;
    const tick = async () => {
      let wait = 1000;
      try {
        const r = await fetch(`/api/papers/${id}/status?shown=${shown.current}`, { cache: "no-store" });
        if (r.status === 401 || r.status === 404) {
          if (alive) setTrouble(r.status === 401 ? "signed-out" : "gone");
          return;
        }
        if (!r.ok) throw new Error("Not ready");
        misses = 0;
        if (alive) setTrouble(null);
        const next: Status = await r.json();
        if (!alive) return;
        if (next.draft) shown.current = next.draft.questions.length;
        const key = `${next.progress?.stage}:${next.progress?.done}`;
        if (step.current.key !== key) step.current = { key, at: Date.now() };
        setElapsed(Date.now() - step.current.at);
        setS((now) => ({ ...next, draft: next.draft ?? now.draft }));
        if (next.status === "ready" || next.status === "failed") {
          router.refresh();
          return;
        }
      } catch {
        misses++;
        wait = Math.min(30_000, 1000 * 2 ** misses);
        if (alive && misses >= 3) setTrouble("slow");
      }
      if (alive) timer.current = setTimeout(tick, wait);
    };
    timer.current = setTimeout(tick, 700);
    return () => {
      alive = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [id, router, round]);

  useEffect(() => {
    if (!trouble || trouble === "gone") return;
    const again = () => { if (document.visibilityState === "visible") setRound((n) => n + 1); };
    window.addEventListener("online", again);
    document.addEventListener("visibilitychange", again);
    return () => {
      window.removeEventListener("online", again);
      document.removeEventListener("visibilitychange", again);
    };
  }, [trouble]);

  const notice = trouble ? (
    <div className="w-full">
      <Notice>
        {trouble === "signed-out" ? <>You&apos;ve been signed out. Your paper is still being written. <a href="/sign-in" className="font-semibold">Sign in again</a> to see it.</>
          : trouble === "gone" ? <>This paper isn&apos;t here any more. <a href="/library" className="font-semibold">Go to All papers</a></>
          : <>We can&apos;t reach Setwise right now. Your paper is still being written, and we&apos;ll keep checking. <button type="button" className="font-semibold underline" onClick={() => setRound((n) => n + 1)}>Check now</button></>}
      </Notice>
    </div>
  ) : null;

  const p = s.progress;
  const pct = s.status === "ready" ? 100 : percent(p, elapsed);
  const idx = Math.max(0, STAGES.findIndex((x) => x.key === p?.stage));
  const C = 2 * Math.PI * 96;
  const label =
    p?.stage === "writing" && p.total
      ? `${p.done} of ${p.total} question${p.total === 1 ? "" : "s"} ready`
      : STAGES[idx]?.label ?? "Starting";

  const draft = s.draft;
  if (draft) {
    const waiting = Math.max(0, (p?.total || draft.questions.length) - draft.questions.length);
    return (
      <div className="mx-auto flex max-w-[800px] flex-col gap-5">
        {notice}
        <div className="sticky top-[76px] z-10 flex flex-col gap-2.5 rounded-[22px] bg-white px-5 py-4 shadow-md">
          <div className="flex items-baseline justify-between gap-3">
            <p aria-live="polite" className="m-0 text-[17px] font-semibold">
              {label}
            </p>
            <span className="text-sm text-text-3 tabular-nums">{pct}%</span>
          </div>
          <div role="progressbar" aria-label="Paper progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-2 overflow-hidden rounded-full bg-[rgb(35_67_154/0.12)]">
            <div className="h-full rounded-full bg-ink" style={{ width: `${pct}%`, transition: "width 600ms cubic-bezier(0.2, 0.9, 0.3, 1)" }} />
          </div>
          <p className="m-0 text-sm text-text-2">
            {p?.message ?? "Start reading now. You can fix and download it once every question has passed its checks."}
          </p>
        </div>
        <article aria-label="Paper so far" className="paper-sheet min-w-0 [overflow-wrap:anywhere] px-6 py-8 text-[15px] leading-[1.55] sm:px-12 sm:py-11">
          <PaperHeader c={draft} levelLabel={levelLabel} heading={title} />
          <CaseStudies c={draft} />
          <div className="mt-6 flex flex-col gap-6">
            {draft.questions.map((q) => (
              <div key={q.number} className="sw-write">
                <QuestionView q={q} />
              </div>
            ))}
          </div>
          {waiting ? (
            <p className="m-0 mt-6 animate-pulse text-text-3 motion-reduce:animate-none">
              {waiting === 1 ? "1 more question is" : `${waiting} more questions are`} being written…
            </p>
          ) : null}
        </article>
        <p className="m-0 text-center text-sm text-text-2">You can leave this page. We&apos;ll email you when it&apos;s ready, and it&apos;ll be in All papers.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-[560px] flex-col items-center gap-6 rounded-[30px] bg-white shadow-md px-6 py-9 sm:px-10">
      <p className="m-0 text-center text-sm font-semibold text-text-3">{title}</p>
      {notice}
      <div className="relative size-[200px]">
        <svg width="200" height="200" viewBox="0 0 220 220" aria-hidden="true">
          <circle cx="110" cy="110" r="96" fill="none" stroke="rgb(35 67 154 / 0.12)" strokeWidth="14" />
          <circle
            cx="110"
            cy="110"
            r="96"
            fill="none"
            stroke="#23439A"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - pct / 100)}
            transform="rotate(-90 110 110)"
            style={{ transition: "stroke-dashoffset 600ms cubic-bezier(0.2, 0.9, 0.3, 1)" }}
          />
        </svg>
        <span className="tracking-display absolute inset-0 flex items-center justify-center text-[48px] font-[680]">{pct}%</span>
      </div>
      <p aria-live="polite" className="m-0 text-[18px] font-semibold">
        {label}
      </p>
      <ol className="m-0 flex w-full list-none flex-col gap-1 p-0 text-[15px]">
        {STAGES.map((st, i) => {
          const done = i < idx || s.status === "ready";
          const now = i === idx && s.status !== "ready";
          return (
            <li key={st.key} className={`flex items-center gap-3 rounded-xl px-2 py-1.5 ${now || done ? "text-text" : "text-text-3"}`}>
              <span
                aria-hidden="true"
                className={`flex size-5 shrink-0 items-center justify-center rounded-full ${done ? "bg-ink" : now ? "bg-ink-soft shadow-[inset_0_0_0_2px_#23439A]" : "shadow-[inset_0_0_0_1.5px_rgb(21_23_28/0.22)]"}`}
              >
                {done ? (
                  <svg width="11" height="11" viewBox="0 0 12 12">
                    <path d="M2.5 6.2l2.3 2.3 4.7-4.9" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : null}
              </span>
              <span className="flex-1">{st.label}</span>
              {st.key === "writing" && p?.total ? (
                <span className="text-sm text-text-3 tabular-nums">
                  {Math.min(p.done, p.total)} of {p.total}
                </span>
              ) : null}
              <span className="sr-only">{done ? "done" : now ? "in progress" : "not started"}</span>
            </li>
          );
        })}
      </ol>
      {p?.message ? <p className="m-0 text-sm text-text-2">{p.message}</p> : null}
      <p className="m-0 text-center text-sm text-text-2">You can leave this page. We'll email you when it's ready, and it'll be in All papers.</p>
    </div>
  );
}
