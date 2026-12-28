import { describe, figureArt, figureTitle, figuresOf } from "@/lib/figures";
import { AnswerSpaceView } from "./answer-space";
import { Wording } from "./wording";
import { hasExtras, listingTitle, tablesFor, type Exhibits } from "@/lib/papers/types";
import { itemName, type Item, type ItemRef } from "@/lib/figures/items";
import type { ReactNode } from "react";
import type { CaseStudy, Listing, PaperContent, Question, QuestionPart } from "@/lib/papers/types";
import { isSubheading } from "@/lib/papers/subheading";

type Branding = { schoolName?: string | null; crest?: string | null; crestOnPapers?: boolean } | null;

export function PaperHeader({ c, levelLabel, branding, heading }: { c: PaperContent; levelLabel: string; branding?: Branding; heading?: ReactNode }) {
  const crest = branding?.crestOnPapers !== false ? branding?.crest : null;
  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 wrap-anywhere">
          <p className="m-0 text-[11px] tracking-[0.06em]">{levelLabel.toUpperCase()}</p>
          <p className="m-0 mt-1 text-[15px] font-bold">{c.unitLabel}</p>
          <p className="m-0 mt-1 text-[22px] leading-tight font-bold">{heading ?? c.title}</p>
          <p className="m-0 mt-1 text-[13px]">
            Time: {c.minutes} minutes · Total marks: {c.totalMarks}
          </p>
          {branding?.schoolName ? <p className="m-0 mt-1 text-[13px]">{branding.schoolName}</p> : null}
        </div>
        {crest ? <img src={crest} alt="" className="size-14 object-contain" /> : null}
      </div>
      <div className="my-4 h-0.5 bg-[#111]" />
    </div>
  );
}

type Tap = { onItem?: (ref: ItemRef, item: Item, from: HTMLElement) => void };

const FRAME = "group/item relative -mx-2 cursor-pointer rounded-lg px-2 py-1 transition-shadow hover:shadow-[0_0_0_2px_rgb(35_67_154/0.45)] focus-within:shadow-[0_0_0_2px_rgb(35_67_154/0.45)]";

function tapped(ref: ItemRef, item: Item, onItem: Tap["onItem"]) {
  if (!onItem) return { frame: "", pill: null, onClick: undefined };
  const open = (from: HTMLElement) => onItem(ref, item, from);
  return {
    frame: FRAME,
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      if (window.getSelection()?.toString()) return;
      event.stopPropagation();
      open(event.currentTarget);
    },
    pill: (
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          open(event.currentTarget);
        }}
        className="sw-press absolute top-1 right-1 z-1 rounded-full bg-ink px-3 py-1.5 font-sans text-[12px] font-semibold text-white shadow-[0_2px_8px_rgb(20_30_60/0.2)] lg:opacity-0 lg:group-hover/item:opacity-100 lg:focus-visible:opacity-100"
      >
        Edit {itemName(item)}
      </button>
    ),
  };
}

function Figures({ of, onItem }: { of: Exhibits } & Tap) {
  const all = figuresOf(of);
  return all.map((figure, index) => {
    const art = figureArt(figure);
    const title = figureTitle(figure);
    const { frame, pill, onClick } = tapped({ kind: figure.kind, index: all.slice(0, index).filter((f) => f.kind === figure.kind).length }, figure, onItem);
    return (
      <figure key={index} onClick={onClick} className={`m-0 mt-3 ${frame}`}>
        {pill}
        {title ? <figcaption className="text-[13px] font-bold">{title}</figcaption> : null}
        <svg viewBox={`0 0 ${art.width} ${art.height}`} role="img" aria-label={describe(figure)} className="mt-1 block h-auto max-w-full" style={{ width: art.width * 1.3 }}>
          {art.image ? <image href={art.image.data} x={art.image.x} y={art.image.y} width={art.image.width} height={art.image.height} preserveAspectRatio="none" /> : null}
          {art.shapes.map((s, i) => <path key={i} d={s.d} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.stroke ? (s.width ?? 1) : undefined} strokeDasharray={s.dash} />)}
          {(art.letters ?? []).map((l, i) => (
            <text key={`t${i}`} x={l.x} y={l.y} textAnchor={l.anchor ?? "middle"} fill={l.fill} fontSize={l.size} fontWeight={l.heavy ? 700 : 400} fontFamily="Verdana, 'DejaVu Sans', Geneva, sans-serif">{l.text}</text>
          ))}
        </svg>
      </figure>
    );
  });
}

export function Tables({ of, onItem }: { of: Exhibits } & Tap) {
  const tables = tablesFor(of).map((table, index) => {
    const { frame, pill, onClick } = tapped({ kind: "table", index }, { kind: "table", of: table }, onItem);
    return (
    <div key={index} onClick={onClick} className={frame || undefined}>
    {pill}
    <figure tabIndex={0} aria-label={table.caption} className="m-0 mt-3 overflow-x-auto">
      <figcaption className="text-[13px] font-bold">{table.caption}</figcaption>
      <table className="mt-1 w-full border-collapse text-[13px] [overflow-wrap:break-word]">
        <thead>
          <tr>
            {table.columns.map((h, k) => (
              <th key={k} scope="col" className="border border-[#111] px-2 py-1 text-left">
                {h || <span className="sr-only">Item</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, k) => (
            <tr key={k}>
              {r.map((cell, m) => (
                <td key={m} className="border border-[#111] px-2 py-1">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
    </div>
    );
  });
  return (
    <>
      {tables}
      <Figures of={of} onItem={onItem} />
    </>
  );
}

export function Listings({ of }: { of?: Listing[] }) {
  return (of ?? []).map((listing, index) => (
    <figure key={index} tabIndex={0} aria-label={listingTitle(listing)} className="m-0 mt-3 overflow-x-auto">
      <figcaption className="text-[13px] font-bold">{listingTitle(listing)}</figcaption>
      <pre className="m-0 mt-1 border border-[#999] p-3 font-mono text-[12.5px] leading-[1.5]">
        <code>{listing.code}</code>
      </pre>
    </figure>
  ));
}

type CaseSlots = { title?: ReactNode; paragraph?: (text: string, index: number) => ReactNode } & Tap;

export function CaseStudyView({ cs, title = cs.title, paragraph = (text) => <Wording text={text} />, onItem }: { cs: CaseStudy } & CaseSlots) {
  return (
    <section className="mt-5">
      <h2 className="m-0 mb-2 text-[16px] font-bold">{title}</h2>
      {cs.body.map((p, j) => (
        <p key={j} className={`m-0 whitespace-pre-line ${isSubheading(p) ? "mb-1.5 mt-3 font-bold" : "mb-2.5"}`}>
          {paragraph(p, j)}
        </p>
      ))}
      <Tables of={cs} onItem={onItem} />
    </section>
  );
}

export function CaseStudies({ c }: { c: PaperContent }) {
  return c.caseStudies.map((cs, i) => <CaseStudyView key={i} cs={cs} />);
}

type Slots = { opening?: (stem: string) => ReactNode; wording?: (part: QuestionPart) => ReactNode; answer?: (part: QuestionPart, lines: ReactNode) => ReactNode } & Tap;

export function QuestionView({ q, lines = true, onItem, opening = (stem) => <Wording text={stem} />, wording = (p) => <Wording text={p.text} />, answer = (_, blank) => blank }: { q: Question; lines?: boolean } & Slots) {
  const extras = hasExtras(q);
  const single = q.parts.length === 1 && !q.stem && !extras;
  const space = (p: QuestionPart) => answer(p, lines ? <AnswerSpaceView part={p} /> : null);
  return (
    <div>
      {single ? (
        <div className="flex gap-3">
          <b className="w-5">{q.number}</b>
          <span className="flex-1 whitespace-pre-line">{wording(q.parts[0])}</span>
          <b>[{q.parts[0].marks}]</b>
        </div>
      ) : (
        <div className="flex gap-3">
          <b className="w-5">{q.number}</b>
          <span className="flex-1 whitespace-pre-line">{q.stem && opening(q.stem)}</span>
        </div>
      )}
      {extras ? (
        <div className="pl-8">
          <Tables of={q} onItem={onItem} />
          <Listings of={q.listings} />
        </div>
      ) : null}
      {single ? (
        <div className="mt-2 ml-8">{space(q.parts[0])}</div>
      ) : (
        q.parts.map((p) => (
          <div key={p.label} className="mt-3">
            <div className="flex gap-3 pl-8">
              <span className="w-7">{p.label}</span>
              <span className="flex-1 whitespace-pre-line">{wording(p)}</span>
              <b>[{p.marks}]</b>
            </div>
            <div className="mt-2 ml-[4.5rem]">{space(p)}</div>
          </div>
        ))
      )}
    </div>
  );
}
