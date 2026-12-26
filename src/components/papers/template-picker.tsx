"use client";

import Image from "next/image";
import { useId, useState } from "react";
import type { PaperKind } from "@/lib/papers/types";
import { templateChoices, templateDetails, type TemplateChoice } from "@/lib/studio/template-choices";
import { PageThumb } from "./page-thumb";

type Props = {
  templates: TemplateChoice[];
  subject: string;
  kind: PaperKind;
  preferred: string;
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
};

export function TemplatePicker({ templates, subject, kind, preferred, value, onChange, disabled }: Props) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const featured = templateChoices(templates, subject, kind, preferred);
  const selected = templates.find(t => t.id === value);
  const detail = templateDetails(value);
  const others = templates.filter(t => !featured.some(f => f.id === t.id));
  const visible = expanded ? [...featured, ...others] :
    selected && others.includes(selected) ? [...featured.slice(0,3), selected] : featured;
  return (
    <fieldset className="m-0 grid min-w-0 gap-2 border-0 p-0" disabled={disabled}>
      <legend className="sr-only">Template</legend>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">Template</span>
        {!!others.length && (
          <button type="button" className="sw-press rounded-full px-3 py-2 text-sm font-semibold text-ink-hover hover:bg-ink-soft"
            aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
            {expanded ? "Show fewer" : "See all"}
          </button>
        )}
      </div>
      <div id={id} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {visible.map(t => {
          const info = templateDetails(t.id);
          return (
            <label key={t.id} className="min-w-0 cursor-pointer" title={info?.suits ?? "Your own template"}>
              <input className="peer sr-only" type="radio" name="templateId" value={t.id} checked={t.id === value}
                aria-label={t.name} onChange={() => onChange(t.id)} />
              <span className="sw-press flex flex-col items-center gap-2 rounded-2xl bg-black/4 p-3 text-center text-sm peer-checked:bg-ink-soft peer-checked:font-semibold peer-checked:text-ink-hover peer-checked:ring-2 peer-checked:ring-inset peer-checked:ring-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                <span className="relative block aspect-[1/1.414] w-full max-w-[105px]">
                  {info ? <Image src={`/templates/${t.id}/1.webp`} alt="" fill sizes="108px" className="object-contain drop-shadow-sm" /> :
                    <PageThumb title={subject} heading={t.name} preview={null} accent={t.accent} />}
                </span>
                <span className="w-full truncate">{t.name}</span>
              </span>
            </label>
          );
        })}
      </div>
      <p className="m-0 text-sm text-text-2">{selected?.name} · {detail?.suits ?? "Your own template"}</p>
    </fieldset>
  );
}
