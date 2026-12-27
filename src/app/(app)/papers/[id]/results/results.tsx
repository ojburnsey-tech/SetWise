"use client";

import { useEffect, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { readAverage, topicResults, type ResultRow } from "@/lib/studio/class-results";

const VERDICT = {
  again: { label: "Go over this again", tone: "bg-[#fdecea] text-danger-ink", bar: "bg-[#b3261b]" },
  nearly: { label: "Nearly there", tone: "bg-warn-bg text-warn-ink", bar: "bg-[#b7791f]" },
  secure: { label: "Secure", tone: "bg-[#eaf5ee] text-[#14532d]", bar: "bg-[#2f7d4f]" },
};

export function Results({ id, classId, unit, topics, rows }: { id: string; classId: string | null; unit: string; topics: string[]; rows: ResultRow[] }) {
  const place = `setwise:averages:${id}`;
  const [averages, setAverages] = useState<Record<number, string>>({});

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const kept = JSON.parse(sessionStorage.getItem(place) ?? "{}") as Record<string, unknown>;
        setAverages(Object.fromEntries(Object.entries(kept).filter((entry): entry is [string, string] => typeof entry[1] === "string")));
      } catch {
        setAverages({});
      }
    });
  }, [place]);

  function change(next: Record<number, string>) {
    setAverages(next);
    try {
      sessionStorage.setItem(place, JSON.stringify(next));
    } catch {
      return;
    }
  }

  const found = topicResults(rows, averages);
  const typed = Object.values(averages).some((text) => text.trim());
  return (
    <div className="grid gap-6">
      <Panel className="bg-white! p-4 sm:p-6">
        <ul className="m-0 grid list-none gap-1 p-0">
          {rows.map(({ number, topic, marks }) => {
            const text = averages[number] ?? "";
            const wrong = text.trim() !== "" && readAverage(text, marks) === null;
            return (
              <li key={number} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-b border-line py-2 last:border-0">
                <b className="tabular-nums">{number}</b>
                <label htmlFor={`average-${number}`} className="min-w-0 text-[15px]"><span className="sr-only">Class average for question {number}, </span>{topic}</label>
                <span className="flex items-center gap-2 text-sm whitespace-nowrap text-text-2">
                  <Input id={`average-${number}`} inputMode="decimal" autoComplete="off" maxLength={6} value={text} aria-invalid={wrong || undefined} aria-describedby={wrong ? `wrong-${number}` : undefined}
                    onChange={(event) => change({ ...averages, [number]: event.target.value })} className="w-20! text-center tabular-nums" />
                  <span className="w-12">out of {marks}</span>
                </span>
                {wrong ? <p id={`wrong-${number}`} className="col-span-3 m-0 text-right text-[13px] text-danger-ink">Type a number from 0 to {marks}.</p> : null}
              </li>
            );
          })}
        </ul>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="m-0 text-[13px] text-text-2">These stay in this browser tab and are gone when you close it. Setwise never receives them.</p>
          {typed ? <Button type="button" size="sm" variant="ghost" onClick={() => change({})}>Clear</Button> : null}
        </div>
      </Panel>
      <section aria-live="polite" aria-label="Topics, weakest first">
        {found.length ? (
          <>
            <h2 className="mt-0 mb-3 text-xl font-semibold">Weakest topics first</h2>
            <ul className="m-0 grid list-none gap-3 p-0">
              {found.map(({ topic, share, numbers, verdict }) => {
                const look = VERDICT[verdict];
                const percent = Math.round(share * 100);
                return (
                  <li key={topic} className="grid gap-2.5 rounded-[18px] bg-white p-4 shadow-[0_0_0_0.5px_rgb(21_23_28/0.1)]">
                    <div className="flex flex-wrap items-center gap-2">
                      <b className="min-w-0 flex-1 basis-40">{topic}</b>
                      <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${look.tone}`}>{look.label}</span>
                      <b className="w-12 text-right tabular-nums">{percent}%</b>
                    </div>
                    <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-[rgb(21_23_28/0.08)]">
                      <div className={`h-full origin-left rounded-full transition-transform duration-300 motion-reduce:transition-none ${look.bar}`} style={{ transform: `scaleX(${share})` }} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm text-text-2">{numbers.length === 1 ? "Question" : "Questions"} {numbers.join(", ")}</span>
                      {verdict !== "secure" && topics.includes(topic) ? (
                        <ButtonLink size="sm" variant="outline" prefetch={false} href={`/papers/new?${new URLSearchParams({ ...(classId ? { class: classId } : {}), unit, topic })}`} aria-label={`Make a paper on ${topic}`}>Make a paper on this</ButtonLink>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        ) : <p className="m-0 px-1 text-text-2">Type an average above and the topics will appear here.</p>}
      </section>
    </div>
  );
}
