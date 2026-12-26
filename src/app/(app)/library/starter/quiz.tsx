"use client";

import { useState } from "react";
import { DownloadLink } from "@/components/ui/download-link";
import { Button, buttonClass } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import type { Starter } from "@/lib/starters";
import { replaceQuestion, selectQuestions } from "@/lib/starters/selection";
import { Board } from "./board";

export function StarterQuiz({ set, version }: { set: Starter; version: string }) {
  const [order, choose] = useState([0,1,2,3,4]);
  const [message, announce] = useState("");
  const [answers, show] = useState(false);
  const items = selectQuestions(set, order);
  const code = order.map(n => n+1).join("");
  const url = "/api/starter?" + new URLSearchParams({ course: set.key, order: order.join(""), v: version });
  function shuffle() {
    const next = [...order];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * i);
      [next[i], next[j]] = [next[j], next[i]];
    }
    choose(next);
    announce("Order changed. The downloads now match this order.");
  }
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <Panel className="p-4 sm:p-6">
        <p className="text-sm font-semibold text-ink">{set.course}</p>
        <h2 className="mt-1 text-2xl leading-tight font-semibold tracking-tight">{set.title}</h2>
        <div className="my-4 flex flex-wrap gap-2">
          <Board title={set.title} items={items} />
          <Button variant="outline" onClick={shuffle}>Shuffle</Button>
          <Button variant="quiet" aria-pressed={answers} onClick={() => show(!answers)}>{answers ? "Hide answers" : "Check answers"}</Button>
        </div>
        <p role="status" className="text-sm text-text-2">{message}</p>
        <ol aria-label="Quiz questions" className="mt-3 divide-y divide-line border-y border-line">
          {items.map(([q,a], i) => (
            <li key={i} className="flex items-baseline gap-3 py-3">
              <span aria-hidden="true" className="font-semibold text-ink tabular-nums">{i+1}</span>
              <div className="min-w-0 flex-1">
                <p className="text-base leading-snug">{q}</p>
                {answers && <p className="mt-2 text-ink-hover"><span className="font-semibold">Suggested answer</span> · {a}</p>}
              </div>
              <Button variant="outline" size="sm" aria-label={"Swap question " + (i+1)} onClick={() => {
                choose(replaceQuestion(order, i));
                announce("Question " + (i+1) + " changed. Swap it again to undo.");
              }}>Swap</Button>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-text-2">There’s one spare question. The board always opens with answers hidden.</p>
      </Panel>
      <div className="space-y-6">
        <Panel className="p-5">
          <h2 className="text-lg font-semibold">Print set {code}</h2>
          {(["questions","answers"] as const).map(side => (
            <div key={side} className="mt-4">
              <h3 className="mb-2 font-medium">{side === "answers" ? "Answer slide" : "Pupil sheet"}</h3>
              <div className="flex flex-wrap gap-2">
                {(["pdf","docx"] as const).map(format => {
                  const label = format === "pdf" ? "PDF" : "Word";
                  return <DownloadLink key={format} className={buttonClass("outline")} href={url + "&format=" + format + "&what=" + side}
                    aria-label={(side === "answers" ? "Answer slide " : "Pupil sheet ") + label}>{label}</DownloadLink>;
                })}
              </div>
            </div>
          ))}
        </Panel>
        <aside className="px-2 text-text-2">
          <h2 className="mb-2 text-lg font-semibold text-text">Using the ten minutes</h2>
          <p>Allow six minutes for recall, two to explain a pair of answers and two to check together.</p>
          <p className="mt-3">{set.teacher}</p>
          <p className="mt-3 text-sm">Independent practice. Check the questions and suggested answers suit your class before use.</p>
        </aside>
      </div>
    </div>
  );
}
