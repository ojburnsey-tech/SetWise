"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { RetrievalItem } from "@/lib/starters";
import { initialClock, toggleClock, clockReading } from "@/lib/starters/clock";

export function Board({ title, items }: { title: string; items: RetrievalItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [clock, setClock] = useState(initialClock);
  const [now, setNow] = useState(0);
  const [answers, show] = useState(false);
  const seconds = clockReading(clock, now);
  const running = clock.started !== null && seconds > 0;
  const left = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  useEffect(() => {
    if (!running) return;
    const tick = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(tick);
  }, [running]);
  function pauseOrStart() {
    const time = Date.now();
    setNow(time);
    setClock(previous => toggleClock(previous, time));
  }
  function toggleAnswers() {
    if (running) pauseOrStart();
    show(!answers);
    dialog.current?.scrollTo(0,0);
  }
  return (
    <>
      <Button onClick={() => dialog.current?.showModal()}>Show on board</Button>
      <dialog ref={dialog} aria-labelledby="quiz-title" onClose={() => { setClock(initialClock()); show(false); }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-auto bg-[#fcfcf9] text-text backdrop:bg-white">
        <div className="mx-auto flex min-h-full max-w-[1700px] flex-col px-[4vw] py-[3vh]">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p aria-live="polite" className="font-semibold text-ink sm:text-lg">{answers ? "Suggested answers" : "Questions · Work from memory"}</p>
              <h2 id="quiz-title" className="mt-1 text-[clamp(1.25rem,3.9vmin,3.4rem)] leading-tight font-bold tracking-tight">{title}</h2>
            </div>
            <div role="timer" aria-label="Time left" className="ml-3 text-[clamp(1.75rem,5.4vmin,5rem)] font-semibold text-ink tabular-nums">{left}</div>
          </header>
          <ol aria-label={answers ? "Suggested answers" : "Board questions"}
            className="my-[2vh] flex flex-1 flex-col justify-evenly divide-y divide-slate-300 border-y border-slate-300">
            {items.map((pair, i) => (
              <li key={i} className="flex items-baseline gap-[2.5vw] py-[1.1vh] text-[clamp(1.05rem,3.4vmin,3rem)] leading-[1.23] font-medium">
                <span aria-hidden="true" className="min-w-[1.2em] text-center font-bold text-ink tabular-nums">{i+1}</span>
                <span>{pair[answers ? 1 : 0]}</span>
              </li>
            ))}
          </ol>
          <footer className="flex flex-wrap items-center gap-2">
            {!answers && <Button disabled={!seconds} onClick={pauseOrStart} variant="outline">
              {running ? "Pause" : seconds === 600 ? "Start timer" : seconds ? "Resume" : "Time’s up"}
            </Button>}
            {!answers && <Button onClick={() => setClock(initialClock())} variant="quiet">Reset</Button>}
            <Button onClick={toggleAnswers}>{answers ? "Show questions" : "Show answers"}</Button>
            <Button className="ml-auto" variant="outline" onClick={() => dialog.current?.close()}>Exit board</Button>
          </footer>
        </div>
      </dialog>
    </>
  );
}
