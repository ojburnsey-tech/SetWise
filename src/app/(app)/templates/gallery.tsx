"use client";

import Image from "next/image";
import { attempt } from "@/lib/trouble";
import { useState, useTransition } from "react";
import { setDefaultTemplate, deleteTemplate } from "@/app/actions/templates";
import { Button } from "@/components/ui/button";
import { Panel, Pill } from "@/components/ui/panel";
import { DESIGNS } from "@/lib/designs";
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

const PAGES = ["First page", "Second page", "Mark scheme"];

function Page({ t, page, sizes, className = "" }: { t: TemplateStyle; page: number; sizes: string; className?: string }) {
  return <Image src={`/templates/${t.id}/${page + 1}.webp`} alt="" fill sizes={sizes} className={`object-contain ${className}`} />;
}

function Sketch({ t }: { t: TemplateStyle }) {
  return (
    <span className="absolute inset-x-[14%] inset-y-0 flex flex-col gap-1.5 bg-white p-4 shadow-[0_0_0_1px_rgb(21_23_28/0.08)]">
      <i className="h-1.5 w-1/2 rounded" style={{ background: t.accent }} />
      <i className="h-1 w-full rounded bg-[#E3E6EC]" />
      <i className="h-1 w-4/5 rounded bg-[#E3E6EC]" />
      <i className="h-1 w-full rounded bg-[#E3E6EC]" />
    </span>
  );
}

function Pages({ t }: { t: TemplateStyle }) {
  const [page, setPage] = useState(0);
  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[1/1.414]">
        <Page t={t} page={page} sizes="340px" className="drop-shadow-[0_1px_3px_rgb(21_23_28/0.25)]" />
      </div>
      <div role="group" aria-label={`Pages of ${t.name}`} className="flex gap-1.5">
        {PAGES.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === page}
            onClick={() => setPage(i)}
            className={`min-h-9 flex-1 rounded-xl px-2 text-[13px] font-semibold ${i === page ? "bg-ink-soft text-ink-hover" : "text-text-2 hover:bg-[rgb(21_23_28/0.05)]"}`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TemplateGallery({ builtIn, mine, current }: { builtIn: TemplateStyle[]; mine: TemplateStyle[]; current: string }) {
  const all = [...builtIn, ...mine];
  const [sel, setSel] = useState(current);
  const [def, setDef] = useState(current);
  const [pending, start] = useTransition();
  const chosen = all.find((t) => t.id === sel) ?? builtIn[0];
  const design = DESIGNS.find((d) => d.id === chosen.design);
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
      <div role="listbox" aria-label="Templates" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {all.map((t) => {
          const on = t.id === chosen.id;
          const info = DESIGNS.find((d) => d.id === t.design);
          return (
            <button
              key={t.id}
              type="button"
              role="option"
              aria-selected={on}
              onClick={() => setSel(t.id)}
              className={`flex flex-col rounded-[18px] bg-white p-3 text-left ${on ? "shadow-[0_0_0_2px_#23439A]" : "shadow-[0_0_0_1px_rgb(21_23_28/0.08)] hover:shadow-[0_0_0_1px_rgb(21_23_28/0.25)]"}`}
            >
              <span aria-hidden="true" className="relative mb-3 block aspect-[4/5] w-full overflow-hidden rounded-[10px] bg-[#ECEEF2]">
                <span className="absolute inset-3">
                  {t.builtIn ? <Page t={t} page={0} sizes="(min-width: 1024px) 220px, 45vw" className="drop-shadow-[0_1px_2px_rgb(21_23_28/0.25)]" /> : <Sketch t={t} />}
                </span>
              </span>
              <span className="font-semibold">{t.name}</span>
              <span className="text-[13px] text-text-3">{info?.suits ?? (t.builtIn ? "Plain and quick to print" : "Yours")}</span>
            </button>
          );
        })}
      </div>
      <Panel as="aside" className="flex flex-col gap-4 lg:sticky lg:top-24">
        <div className="flex items-center justify-between">
          <h2 className="m-0 text-[20px] font-[680]">{chosen.name}</h2>
          {def === chosen.id ? <Pill>Your default</Pill> : null}
        </div>
        {chosen.builtIn ? <Pages key={chosen.id} t={chosen} /> : <Preview t={chosen} />}
        <p className="m-0 text-sm text-text-2">
          {design?.summary ?? `${FONTS.find((f) => f.id === chosen.bodyFont)?.label} text · ${FONTS.find((f) => f.id === chosen.headingFont)?.label} headings`}
        </p>
        <Button
          disabled={pending || def === chosen.id}
          onClick={() =>
            start(async () => {
              if (await attempt(() => setDefaultTemplate(chosen.id))) setDef(chosen.id);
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
                if (await attempt(() => deleteTemplate(chosen.id))) setSel("minimal");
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
