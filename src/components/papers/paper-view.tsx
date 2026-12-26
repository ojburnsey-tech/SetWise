import { describe, figureArt, figureTitle, figuresOf } from "@/lib/figures";
import { typeset } from "@/lib/figures/typeset";
import { hasExtras, listingTitle, tablesFor, type Exhibits } from "@/lib/papers/types";
import type { ReactNode } from "react";
import type { Listing, PaperContent, Question, QuestionPart } from "@/lib/papers/types";

type Branding = { schoolName?: string | null; crest?: string | null; crestOnPapers?: boolean } | null;

export function PaperHeader({ c, levelLabel, branding, heading }: { c: PaperContent; levelLabel: string; branding?: Branding; heading?: string }) {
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

function Figures({ of }: { of: Exhibits }) {
  return figuresOf(of).map((figure, index) => {
    const art = figureArt(figure);
    const title = figureTitle(figure);
    return (
      <figure key={index} className="m-0 mt-3">
        {title ? <figcaption className="text-[13px] font-bold">{title}</figcaption> : null}
        <svg viewBox={`0 0 ${art.width} ${art.height}`} role="img" aria-label={describe(figure)} className="mt-1 block h-auto max-w-full" style={{ width: art.width * 1.3 }}>
          {art.shapes.map((s, i) => <path key={i} d={s.d} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.stroke ? (s.width ?? 1) : undefined} strokeDasharray={s.dash} />)}
          {(art.letters ?? []).map((l, i) => (
            <text key={`t${i}`} x={l.x} y={l.y} textAnchor={l.anchor ?? "middle"} fill={l.fill} fontSize={l.size} fontWeight={l.heavy ? 700 : 400} fontFamily="Verdana, 'DejaVu Sans', Geneva, sans-serif">{l.text}</text>
          ))}
        </svg>
      </figure>
    );
  });
}

function Tables({ of }: { of: Exhibits }) {
  const tables = tablesFor(of).map((table, index) => (
    <figure key={index} tabIndex={0} aria-label={table.caption} className="m-0 mt-3 overflow-x-auto">
      <figcaption className="text-[13px] font-bold">{table.caption}</figcaption>
      <table className="mt-1 w-full border-collapse text-[13px]">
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
  ));
  return (
    <>
      {tables}
      <Figures of={of} />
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

export function CaseStudies({ c }: { c: PaperContent }) {
  return (
    <>
      {c.caseStudies.map((cs, i) => (
        <section key={i} className="mt-5">
          <h2 className="m-0 mb-2 text-[16px] font-bold">{cs.title}</h2>
          {cs.body.map((p, j) => (
            <p key={j} className="m-0 mb-2.5 whitespace-pre-line">
              {typeset(p)}
            </p>
          ))}
          <Tables of={cs} />
        </section>
      ))}
    </>
  );
}

function AnswerLines({ count }: { count: number }) {
  return Array.from({ length: Math.min(count, 6) }, (_, i) => <div key={i} className="answer-line" />);
}

type Slots = { wording?: (part: QuestionPart) => ReactNode; answer?: (part: QuestionPart, lines: ReactNode) => ReactNode };

export function QuestionView({ q, lines = true, wording = (p) => typeset(p.text), answer = (_, blank) => blank }: { q: Question; lines?: boolean } & Slots) {
  const extras = hasExtras(q);
  const single = q.parts.length === 1 && !q.stem && !extras;
  const space = (p: QuestionPart) => answer(p, lines ? <AnswerLines count={p.answerLines} /> : null);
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
          <span className="flex-1 whitespace-pre-line">{q.stem && typeset(q.stem)}</span>
        </div>
      )}
      {extras ? (
        <div className="pl-8">
          <Tables of={q} />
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
