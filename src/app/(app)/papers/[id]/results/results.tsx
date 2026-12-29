"use client";

import { useEffect, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Check, Input } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { partKey, readAverage, topicResults, type Averages, type ResultRow } from "@/lib/studio/class-results";

const VERDICT = {
  again: { label: "Go over this again", tone: "bg-[#fdecea] text-danger-ink", bar: "bg-[#b3261b]" },
  nearly: { label: "Nearly there", tone: "bg-warn-bg text-warn-ink", bar: "bg-[#b7791f]" },
  secure: { label: "Secure", tone: "bg-[#eaf5ee] text-[#14532d]", bar: "bg-[#2f7d4f]" },
  mixed: { label: "Can't tell which topic", tone: "bg-[rgb(21_23_28/0.06)] text-text-2", bar: "bg-[#7a8190]" },
};

function Average({ id, name, topic, marks, value, sub, onChange }: { id: string; name: string; topic: string; marks: number; value: string; sub?: boolean; onChange: (text: string) => void }) {
  const wrong = value.trim() !== "" && readAverage(value, marks) === null;
  return (
    <div className={`grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-x-2 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto] sm:gap-x-3 gap-y-1 py-2 ${sub ? "pl-1 sm:pl-6" : ""}`}>
      <b className={`tabular-nums ${sub ? "text-sm font-semibold text-text-2" : ""}`}>{sub ? name.replace(/^\d+/, "") : name}</b>
      <label htmlFor={id} className="min-w-0 text-[15px]"><span className="sr-only">Class average for question {name}, </span>{topic}</label>
      <span className="flex items-center gap-2 text-sm whitespace-nowrap text-text-2">
        <Input id={id} inputMode="decimal" autoComplete="off" maxLength={6} value={value} aria-invalid={wrong || undefined} aria-describedby={wrong ? `${id}-wrong` : undefined}
          onChange={(event) => onChange(event.target.value)} className="w-16! text-center sm:w-20! tabular-nums" />
        <span className="w-14">out of {marks}</span>
      </span>
      {wrong ? <p id={`${id}-wrong`} className="col-span-3 m-0 text-right text-[13px] text-danger-ink">Type a number from 0 to {marks}.</p> : null}
    </div>
  );
}

function FollowUp({ weak, more, classId, subject, unit }: { weak: string[]; more: string[]; classId: string | null; subject: string; unit: string }) {
  const [off, setOff] = useState<ReadonlySet<string>>(new Set());
  const [extra, setExtra] = useState<ReadonlySet<string>>(new Set());
  const chosen = [...weak.filter((t) => !off.has(t)), ...more.filter((t) => extra.has(t))];
  const flip = (set: ReadonlySet<string>, topic: string) => {
    const next = new Set(set);
    if (!next.delete(topic)) next.add(topic);
    return next;
  };
  const link = (kind: string, steps?: boolean) => `/papers/new?${new URLSearchParams([...(classId ? [["class", classId]] : []), ["subject", subject], ["unit", unit], ["kind", kind], ...(steps ? [["steps", "1"]] : []), ...chosen.map((t) => ["topic", t])])}`;
  const work = [
    { kind: "quiz", title: "Quick quiz", note: "Ten marks on just these topics" },
    { kind: "class-test", title: "Follow-up test", note: "Longer questions, to see if it has sunk in" },
    { kind: "class-test", steps: true, title: "Homework in three steps", note: "Easier, usual and harder questions, so everyone can start somewhere" },
    { kind: "booklet", title: "Revision booklet", note: "Plenty of practice. Part of every paid plan" },
  ];
  return (
    <Panel as="section" className="bg-white! p-4 sm:p-6">
      <h2 className="mt-0 mb-1 text-xl font-semibold">What next?</h2>
      <p className="m-0 mb-3 text-sm text-text-2">Tick what to practise again, then choose what to make. You&apos;ll see the full form before any credits are used.</p>
      <div className="mb-4 grid gap-2 sm:grid-cols-2">
        {weak.map((topic) => <Check key={topic} checked={!off.has(topic)} onChange={() => setOff(flip(off, topic))} label={topic} />)}
        {more.map((topic) => <Check key={topic} checked={extra.has(topic)} onChange={() => setExtra(flip(extra, topic))} label={topic} />)}
      </div>
      {chosen.length ? (
        <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
          {work.map(({ kind, steps, title, note }) => (
            <li key={title}>
              <ButtonLink href={link(kind, steps)} prefetch={false} variant="outline" className="h-full! w-full flex-col! items-start! gap-0.5! rounded-2xl! px-4! py-3! text-left">
                <span className="font-semibold">{title}</span>
                <span className="text-[13px] font-normal whitespace-normal text-text-2">{note}</span>
              </ButtonLink>
            </li>
          ))}
        </ul>
      ) : <p role="status" className="m-0 text-sm text-text-2">Tick at least one topic.</p>}
      <p className="m-0 mt-3 text-sm text-text-2">Need something for tomorrow morning? <ButtonLink href={`/library/starter?course=${encodeURIComponent(subject)}`} variant="ghost" size="sm" className="px-1!">Open a 10-minute quiz</ButtonLink> It covers the whole subject and is free.</p>
    </Panel>
  );
}

export function Results({ id, classId, subject, unit, topics, rows }: { id: string; classId: string | null; subject: string; unit: string; topics: string[]; rows: ResultRow[] }) {
  const place = `setwise:averages:${id}`;
  const [averages, setAverages] = useState<Averages>({});
  const [whole, setWhole] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const kept = JSON.parse(sessionStorage.getItem(place) ?? "{}") as Record<string, unknown>;
        const texts = Object.entries(kept).filter((entry): entry is [string, string] => typeof entry[1] === "string");
        setAverages(Object.fromEntries(texts.flatMap(([key, text]) => {
          if (!/^\d+$/.test(key)) return [[key, text]];
          return [];
        })));
        setWhole(new Set(rows.filter((row) => row.parts && typeof kept[row.key] === "string" && kept[row.key]).map((row) => row.key)));
      } catch {
        setAverages({});
      }
    });
  }, [place, rows]);

  function change(next: Averages) {
    setAverages(next);
    try {
      sessionStorage.setItem(place, JSON.stringify(next));
    } catch {
      return;
    }
  }

  function swapWay(row: ResultRow) {
    const next = { ...averages };
    const byPart = whole.has(row.key);
    if (byPart) delete next[row.key];
    else for (const part of row.parts ?? []) delete next[partKey(row, part.label)];
    const ways = new Set(whole);
    if (byPart) ways.delete(row.key);
    else ways.add(row.key);
    setWhole(ways);
    change(next);
  }

  const found = topicResults(rows, averages);
  const typed = Object.values(averages).some((text) => text.trim());
  const known = found.filter((f) => f.verdict !== "mixed" && topics.includes(f.topic));
  const weak = known.filter((f) => f.verdict !== "secure").map((f) => f.topic);
  const unsure = [...new Set(found.flatMap((f) => f.topics ?? []))].filter((t) => topics.includes(t) && !weak.includes(t));
  return (
    <div className="grid gap-6">
      <Panel className="bg-white! p-4 sm:p-6">
        <ul className="m-0 grid list-none gap-1 p-0">
          {rows.map((row) => (
            <li key={row.key} className="border-b border-line last:border-0">
              {row.parts && !whole.has(row.key) ? (
                <>
                  <p className="m-0 pt-2.5 text-[15px]"><b className="mr-3 tabular-nums">{row.number}</b>This question tests more than one topic</p>
                  {row.parts.map((part) => (
                    <Average key={part.label} sub id={`average-${row.number}-${part.label.replace(/\W/g, "")}`} name={row.number + part.label} topic={part.topic} marks={part.marks}
                      value={averages[partKey(row, part.label)] ?? ""} onChange={(text) => change({ ...averages, [partKey(row, part.label)]: text })} />
                  ))}
                </>
              ) : (
                <Average id={`average-${row.number}`} name={String(row.number)} topic={row.topic} marks={row.marks} value={averages[row.key] ?? ""} onChange={(text) => change({ ...averages, [row.key]: text })} />
              )}
              {row.parts ? <p className="m-0 pb-2"><Button type="button" size="sm" variant="ghost" className="px-1!" onClick={() => swapWay(row)}>{whole.has(row.key) ? "Type an average for each part instead" : "I only have the total for this question"}</Button></p> : null}
            </li>
          ))}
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
              {found.map(({ topic, share, numbers, verdict, topics: several }) => {
                const look = VERDICT[verdict];
                return (
                  <li key={topic + numbers.join()} className="grid gap-2.5 rounded-[18px] bg-white p-4 shadow-[0_0_0_0.5px_rgb(21_23_28/0.1)]">
                    <div className="flex flex-wrap items-center gap-2">
                      <b className="min-w-0 flex-1 basis-40">{topic}</b>
                      <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${look.tone}`}>{look.label}</span>
                      <b className="w-12 text-right tabular-nums">{Math.round(share * 100)}%</b>
                    </div>
                    <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-[rgb(21_23_28/0.08)]">
                      <div className={`h-full origin-left rounded-full transition-transform duration-300 motion-reduce:transition-none ${look.bar}`} style={{ transform: `scaleX(${share})` }} />
                    </div>
                    <span className="text-sm text-text-2">
                      {numbers.length === 1 ? "Question" : "Questions"} {numbers.join(", ")}{several ? `. It covers ${several.join(", ")}, so type an average for each part to find out which one needs work.` : ""}
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        ) : <p className="m-0 px-1 text-text-2">Type an average above and the topics will appear here.</p>}
      </section>
      {weak.length + unsure.length ? <FollowUp weak={weak} more={unsure} classId={classId} subject={subject} unit={unit} /> : null}
    </div>
  );
}
