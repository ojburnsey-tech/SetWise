"use client";

import { useState } from "react";
import { Segmented } from "@/components/ui/segmented";
import { Listings, PaperHeader } from "@/components/papers/paper-view";
import type { PaperContent } from "@/lib/papers/types";

export function MarkSchemeTabs({ content, levelLabel, branding }: { content: PaperContent; levelLabel: string; branding: { schoolName?: string | null; crest?: string | null; crestOnPapers?: boolean } | null }) {
  const hasModels = content.questions.some((q) => q.modelAnswer);
  const [tab, setTab] = useState("scheme");
  return (
    <div className="flex flex-col gap-5">
      {hasModels ? (
        <div className="max-w-sm">
          <Segmented
            label="Show"
            value={tab}
            onChange={setTab}
            options={[
              { value: "scheme", label: "Mark scheme" },
              { value: "models", label: "Model answers" },
            ]}
          />
        </div>
      ) : null}
      <article className="paper-sheet px-6 py-8 text-[15px] leading-[1.55] sm:px-12 sm:py-11">
        <PaperHeader c={content} levelLabel={levelLabel} branding={branding} heading={tab === "scheme" ? `Mark scheme: ${content.title}` : `Model answers: ${content.title}`} />
        {content.questions.map((q) => (
          <section key={q.number} className="mt-5">
            {tab === "scheme"
              ? q.markScheme.map((m) => {
                  const part = q.parts.find((p) => p.label === m.label);
                  return (
                    <div key={m.label} className="mb-4">
                      <div className="flex gap-3 font-bold">
                        <span className="w-10">
                          {q.number}
                          {q.parts.length > 1 ? ` ${m.label}` : ""}
                        </span>
                        <span className="flex-1 font-normal whitespace-pre-line">{part?.text}</span>
                        <span>[{m.marks}]</span>
                      </div>
                      {m.levels?.length ? (
                        <table className="mt-2 w-full border-collapse text-[13px]">
                          <thead>
                            <tr>
                              <th scope="col" className="w-[16%] border border-[#999] px-2 py-1 text-left">
                                Level
                              </th>
                              <th scope="col" className="w-[14%] border border-[#999] px-2 py-1 text-left">
                                Marks
                              </th>
                              <th scope="col" className="w-[70%] border border-[#999] px-2 py-1 text-left">
                                Descriptor
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {m.levels.map((l) => (
                              <tr key={l.level}>
                                <th scope="row" className="border border-[#999] px-2 py-1 text-left">
                                  {l.level}
                                </th>
                                <td className="border border-[#999] px-2 py-1">{l.marks}</td>
                                <td className="border border-[#999] px-2 py-1">{l.descriptor}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : null}
                      <ul className="mt-2 mb-0 ml-10 pl-4">
                        {m.guidance.map((g, i) => (
                          <li key={i} className="whitespace-pre-line">{g}</li>
                        ))}
                      </ul>
                      <div className="ml-10">
                        <Listings of={m.listings} />
                      </div>
                    </div>
                  );
                })
              : (
                <div className="mb-4">
                  <p className="m-0 font-bold">Question {q.number}</p>
                  <p className="m-0 mt-1 whitespace-pre-line rounded bg-[#F3F4F6] p-3">{q.modelAnswer ?? "No model answer for this question."}</p>
                </div>
              )}
          </section>
        ))}
      </article>
    </div>
  );
}
