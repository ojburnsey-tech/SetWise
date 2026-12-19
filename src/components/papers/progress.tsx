"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { STAGES, type ProgressState } from "@/lib/papers/types";

type Status = { status: string; progress: ProgressState | null; error?: string | null };

function percent(p: ProgressState | null) {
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
  const frac = p.stage === "writing" && p.total ? p.done / p.total : 0;
  return Math.round(a + (b - a) * frac);
}

export function GenerationProgress({ id, initial, title }: { id: string; initial: Status; title: string }) {
  const router = useRouter();
  const [s, setS] = useState<Status>(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const r = await fetch(`/api/papers/${id}/status`, { cache: "no-store" });
        if (r.ok) {
          const next: Status = await r.json();
          if (!alive) return;
          setS(next);
          if (next.status === "ready" || next.status === "failed") {
            router.refresh();
            return;
          }
        }
      } catch {}
      if (alive) timer.current = setTimeout(tick, 1000);
    };
    timer.current = setTimeout(tick, 700);
    return () => {
      alive = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [id, router]);

  const p = s.progress;
  const pct = s.status === "ready" ? 100 : percent(p);
  const idx = Math.max(0, STAGES.findIndex((x) => x.key === p?.stage));
  const C = 2 * Math.PI * 96;
  const label =
    p?.stage === "writing" && p.total
      ? `Writing question ${Math.min(p.done + 1, p.total)} of ${p.total}`
      : STAGES[idx]?.label ?? "Starting";

  return (
    <div data-glass className="mx-auto flex max-w-[560px] flex-col items-center gap-6 rounded-[30px] px-6 py-9 sm:px-10">
      <p className="m-0 text-center text-sm font-semibold text-text-3">{title}</p>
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
      <p className="m-0 text-center text-sm text-text-2">You can leave this page. We'll email you when it's ready, and it'll be in your library.</p>
    </div>
  );
}
