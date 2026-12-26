"use client";

import { useState } from "react";
import { DownloadLink } from "@/components/ui/download-link";
import { CaseStudies, PaperHeader, QuestionView } from "@/components/papers/paper-view";
import { buttonClass } from "@/components/ui/button";
import { Check } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import type { PaperContent } from "@/lib/papers/types";
import { adaptPaper } from "@/lib/studio/copies";

export function Copies({ paper, level, id, version }: { paper: PaperContent; level: string; id: string; version: string }) {
  const [large, enlarge] = useState(false);
  const [plain, simplify] = useState(false);
  const [scaffold, prompt] = useState(false);
  const { content, changes } = adaptPaper(paper, { large, plain, scaffold });
  const params = new URLSearchParams({ pupil: "1", v: version, large: String(Number(large)), plain: String(Number(plain)), scaffold: String(Number(scaffold)) });
  const path = "/api/papers/" + id + "/file?" + params.toString();
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[21rem_minmax(0,1fr)]">
      <Panel className="space-y-5">
        <fieldset className="space-y-4">
          <legend className="text-xl font-semibold">Choose any combination</legend>
          <Check checked={large} onChange={e => enlarge(e.target.checked)} label={<span><strong>Large print</strong><span className="block text-sm text-text-3">Larger text and more space between lines.</span></span>} />
          <Check checked={plain} onChange={e => simplify(e.target.checked)} label={<span><strong>Plainer wording</strong><span className="block text-sm text-text-3">Shorten familiar phrases in tasks and instructions. Keep the subject vocabulary.</span></span>} />
          <Check checked={scaffold} onChange={e => prompt(e.target.checked)} label={<span><strong>Extra prompts</strong><span className="block text-sm text-text-3">Add planning steps and more writing space.</span></span>} />
        </fieldset>
        <p role="status" className="text-sm font-medium text-ink">
          {plain && (changes ? changes + (changes === 1 ? " passage changed. " : " passages changed. ") : "No phrases needed changing. ")}
          {content.totalMarks} marks · {content.minutes} minutes
        </p>
        <div className="grid grid-cols-2 gap-2">
          <DownloadLink className={buttonClass("solid")} href={path + "&format=pdf"}>PDF</DownloadLink>
          <DownloadLink className={buttonClass("outline")} href={path + "&format=docx"}>Word</DownloadLink>
        </div>
        <p className="text-sm text-text-3">Check the preview before printing. These downloads leave out answers. The saved paper stays as it was.</p>
        <a className="font-semibold underline underline-offset-4" href="#preview">Review the questions</a>
      </Panel>
      <article aria-label="Pupil copy preview" className={"paper-sheet min-w-0 px-4 py-6 break-words sm:px-10 " + (large ? "text-xl leading-relaxed [&_h2]:text-xl [&_table]:text-lg [&_figcaption]:text-lg" : "text-[15px] leading-relaxed")}>
        <PaperHeader c={content} levelLabel={level} />
        <ul className="ml-4 list-disc">{content.instructions.map((line,i) => <li key={i}>{line}</li>)}</ul>
        <CaseStudies c={content} />
        <section id="preview" tabIndex={-1} className="mt-6 scroll-mt-24 space-y-6 border-t border-line pt-5">
          <h2 className="text-xl font-semibold">Questions</h2>
          {content.questions.map(q => <QuestionView key={q.number} q={q} />)}
        </section>
      </article>
    </div>
  );
}
