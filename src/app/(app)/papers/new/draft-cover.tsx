import { KIND_LABEL, type PaperKind } from "@/lib/papers/types";
import { unitTitle } from "@/lib/curriculum/levels";
import { LETTERS, type AskedOutline } from "@/lib/papers/outline";
import type { UnitLite } from "@/lib/curriculum/lite";

type Props = {
  subject: string;
  unit?: UnitLite;
  kind?: PaperKind;
  marks: number;
  minutes: number;
  topics?: string[];
  title?: string;
  design?: string;
  outline?: AskedOutline;
};

const ROWS = 11;

export function DraftCover({ subject, unit, kind, marks, minutes, topics, title, design, outline }: Props) {
  const rows = (outline ?? []).flatMap((parts, q) => parts.map((part, p) => ({ part, q, p, alone: parts.length === 1 })));
  return (
    <div className="paper-sheet flex aspect-[1/1.414] min-w-0 flex-col overflow-hidden p-[8%] text-[12px] leading-[1.45] [overflow-wrap:anywhere]">
      <p key={subject} className="sw-write m-0 font-bold">{subject}</p>
      <p key={unit?.code} className="sw-write m-0 mt-1 line-clamp-3 shrink-0 text-[19px] leading-[1.2] font-bold">
        {title?.trim() || (unit ? unitTitle(unit) : "")}
      </p>
      {title?.trim() && unit && <p className="m-0 mt-1 line-clamp-2 shrink-0">{unitTitle(unit)}</p>}
      {kind && (
        <p key={kind} className="sw-write m-0 mt-1.5">
          {KIND_LABEL[kind]}. Time: {minutes || "…"} minutes. Total marks: {marks || "…"}
        </p>
      )}
      <div className="my-3 h-0.5 shrink-0 bg-[#111]" />
      {outline && (
        <ol className="m-0 flex min-h-0 list-none flex-col gap-1.5 overflow-hidden p-0 leading-[1.3]">
          {rows.slice(0, ROWS).map(({ part, q, p, alone }) => (
            <li key={`${q}-${p}`} className="flex gap-1.5">
              <b className="w-3 shrink-0">{p ? "" : q + 1}</b>
              <span className="w-4 shrink-0">{alone ? "" : `(${LETTERS[p]})`}</span>
              <span className="line-clamp-2 min-w-0 flex-1">{part.command}: {part.topic}</span>
              <span className="shrink-0 tabular-nums">[{part.marks}]</span>
            </li>
          ))}
        </ol>
      )}
      {rows.length > ROWS && <p className="m-0 mt-2">and {rows.length - ROWS} more</p>}
      {topics && !outline && (
        <ol className="m-0 flex min-h-0 list-none flex-col gap-3 overflow-hidden p-0">
          {topics.slice(0, 4).map((t, i) => (
            <li key={t} className="sw-write flex gap-2.5">
              <b>{i + 1}</b>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2">{t}</span>
                <span className="answer-line block h-5!" />
                <span className="answer-line block h-5!" />
              </span>
            </li>
          ))}
        </ol>
      )}
      {topics && !outline && topics.length > 4 && <p className="m-0 mt-2">and {topics.length - 4} more</p>}
      {design && <p className="m-0 mt-auto truncate pt-3 text-right">{design}</p>}
    </div>
  );
}
