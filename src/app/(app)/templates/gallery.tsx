"use client";

import { useState, useTransition } from "react";
import { setDefaultTemplate, deleteTemplate } from "@/app/actions/templates";
import { Button } from "@/components/ui/button";
import { Panel, Pill } from "@/components/ui/panel";
import { FONTS, type TemplateStyle } from "@/lib/templates";

const CSS_FONT: Record<string, string> = {
  Helvetica: "Arial, Helvetica, sans-serif",
  "Times-Roman": "'Times New Roman', Times, serif",
  Inter: "Inter, system-ui, sans-serif",
  Atkinson: "'Atkinson Hyperlegible', Verdana, sans-serif",
  Lora: "Lora, Georgia, serif",
};

export function Preview({ t }: { t: TemplateStyle }) {
  return (
    <div className="paper-sheet p-6 text-[13px] leading-[1.5]" style={{ fontFamily: CSS_FONT[t.bodyFont] }}>
      <p className="m-0 text-[10px] tracking-[0.06em]" style={{ color: t.accent }}>
        A2 BUSINESS STUDIES
      </p>
      <p className="m-0 mt-1 text-[18px] leading-tight" style={{ fontFamily: CSS_FONT[t.headingFont], fontWeight: t.headingWeight === "bold" ? 700 : 400, color: t.accent }}>
        Class test
      </p>
      <div className="my-3 h-[1.5px] bg-[#111]" />
      <div className="flex gap-2">
        <b>1</b>
        <span className="flex-1">Explain two benefits of market research for Ardglass Foods.</span>
        <b>[4]</b>
      </div>
      <div className="answer-line ml-5" />
      <div className="answer-line ml-5" />
    </div>
  );
}

export function TemplateGallery({ builtIn, mine, current }: { builtIn: TemplateStyle[]; mine: TemplateStyle[]; current: string }) {
  const all = [builtIn[0], ...mine, ...builtIn.slice(1)];
  const [sel, setSel] = useState(current);
  const [def, setDef] = useState(current);
  const [pending, start] = useTransition();
  const chosen = all.find((t) => t.id === sel) ?? builtIn[0];
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
      <div role="listbox" aria-label="Templates" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {all.map((t) => {
          const on = t.id === sel;
          return (
            <button
              key={t.id}
              type="button"
              role="option"
              aria-selected={on}
              aria-disabled={!t.available || undefined}
              onClick={() => t.available && setSel(t.id)}
              className={`flex aspect-[3/4] flex-col justify-end rounded-[18px] p-3 text-left ${t.available ? "bg-white" : "bg-[rgb(21_23_28/0.04)]"} ${on ? "shadow-[0_0_0_2px_#23439A]" : "shadow-[0_0_0_1px_rgb(21_23_28/0.08)]"}`}
            >
              {t.available ? (
                <span aria-hidden="true" className="mb-auto flex flex-col gap-1.5 pt-2">
                  <i className="h-1.5 w-1/2 rounded" style={{ background: t.accent }} />
                  <i className="h-1 w-full rounded bg-[#E3E6EC]" />
                  <i className="h-1 w-4/5 rounded bg-[#E3E6EC]" />
                  <i className="h-1 w-full rounded bg-[#E3E6EC]" />
                </span>
              ) : (
                <span className="mb-auto pt-2 text-[12px] text-text-2">No design yet</span>
              )}
              <span className="font-semibold">{t.name}</span>
              <span className="text-[12px] text-text-3">{t.builtIn ? (t.available ? "Built in" : "Coming soon") : "Yours"}</span>
            </button>
          );
        })}
      </div>
      <Panel as="aside" className="sticky top-24 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="m-0 text-[20px] font-[680]">{chosen.name}</h2>
          {def === chosen.id ? <Pill>Your default</Pill> : null}
        </div>
        <Preview t={chosen} />
        <p className="m-0 text-sm text-text-2">
          {FONTS.find((f) => f.id === chosen.bodyFont)?.label} text · {FONTS.find((f) => f.id === chosen.headingFont)?.label} headings
        </p>
        <Button
          disabled={pending || def === chosen.id}
          onClick={() =>
            start(async () => {
              await setDefaultTemplate(chosen.id);
              setDef(chosen.id);
            })
          }
        >
          {def === chosen.id ? "Used for new papers" : `Use ${chosen.name} for new papers`}
        </Button>
        {!chosen.builtIn ? (
          <Button
            variant="ghost"
            size="sm"
            disabled={pending}
            onClick={() =>
              start(async () => {
                await deleteTemplate(chosen.id);
                setSel("minimal");
              })
            }
          >
            Delete this template
          </Button>
        ) : null}
      </Panel>
    </div>
  );
}
