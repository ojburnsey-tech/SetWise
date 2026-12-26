"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { templateDetails, type TemplateChoice } from "@/lib/studio/template-choices";
import { PageThumb } from "../page-thumb";

export function DesignChooser({ designs, subject, value, onChange }: { designs: TemplateChoice[]; subject: string; value: string; onChange: (id: string) => void }) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = list.current;
    const chosen = strip?.querySelector<HTMLElement>("input:checked")?.parentElement;
    if (strip && chosen) strip.scrollLeft = chosen.offsetLeft - (strip.clientWidth - chosen.clientWidth) / 2;
  }, []);
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">Design</legend>
      <div ref={list} className="no-bar relative flex gap-1.5 overflow-x-auto p-2 lg:grid lg:max-h-[calc(100dvh-14rem)] lg:grid-cols-2 lg:gap-2 lg:overflow-y-auto lg:p-3">
        {designs.map((design, index) => {
          const detail = templateDetails(design.id);
          return (
            <label key={design.id} className="relative w-[76px] shrink-0 cursor-pointer lg:w-auto" title={detail?.suits ?? "Your own template"}>
              <input className="peer sr-only" type="radio" name="design" value={design.id} checked={design.id === value}
                aria-label={design.name} onChange={() => onChange(design.id)} />
              <span className="sw-press flex flex-col items-center gap-1.5 rounded-2xl px-1 py-2 text-center text-xs peer-checked:bg-ink-soft peer-checked:font-semibold peer-checked:text-ink-hover peer-checked:ring-2 peer-checked:ring-inset peer-checked:ring-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[-2px] peer-focus-visible:outline-ink lg:text-[13px]">
                <span className="relative block aspect-[1/1.414] w-[42px] lg:w-full lg:max-w-[92px]">
                  {detail ? <Image src={`/templates/${design.id}/1.webp`} alt="" fill sizes="96px" loading={index < 6 ? "eager" : "lazy"} className="object-contain drop-shadow-sm" /> :
                    <PageThumb title={subject} heading={design.name} preview={null} accent={design.accent} />}
                </span>
                <span className="w-full truncate">{design.name}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
