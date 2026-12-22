import { listingTitle, tablesFor } from "@/lib/papers/types";
import type { DataTable, Listing, PaperContent, Question } from "@/lib/papers/types";

type Branding = { schoolName?: string | null; crest?: string | null; crestOnPapers?: boolean } | null;

export function PaperHeader({ c, levelLabel, branding, heading }: { c: PaperContent; levelLabel: string; branding?: Branding; heading?: string }) {
  const crest = branding?.crestOnPapers !== false ? branding?.crest : null;
  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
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

function Tables({ of }: { of: { data?: DataTable | null; tables?: DataTable[] } }) {
  return tablesFor(of).map((table, index) => (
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
              {p}
            </p>
          ))}
          <Tables of={cs} />
        </section>
      ))}
    </>
  );
}

export function QuestionView({ q, lines = true }: { q: Question; lines?: boolean }) {
  const extras = Boolean(q.tables?.length || q.listings?.length);
  const single = q.parts.length === 1 && !q.stem && !extras;
  return (
    <div>
      {single ? (
        <div className="flex gap-3">
          <b className="w-5">{q.number}</b>
          <span className="flex-1 whitespace-pre-line">{q.parts[0].text}</span>
          <b>[{q.parts[0].marks}]</b>
        </div>
      ) : (
        <div className="flex gap-3">
          <b className="w-5">{q.number}</b>
          <span className="flex-1 whitespace-pre-line">{q.stem}</span>
        </div>
      )}
      {extras ? (
        <div className="pl-8">
          <Tables of={q} />
          <Listings of={q.listings} />
        </div>
      ) : null}
      {single
        ? lines && (
            <div className="mt-2 ml-8 flex flex-col">
              {Array.from({ length: Math.min(q.parts[0].answerLines, 6) }, (_, i) => (
                <div key={i} className="answer-line" />
              ))}
            </div>
          )
        : q.parts.map((p) => (
            <div key={p.label} className="mt-3">
              <div className="flex gap-3 pl-8">
                <span className="w-7">{p.label}</span>
                <span className="flex-1 whitespace-pre-line">{p.text}</span>
                <b>[{p.marks}]</b>
              </div>
              {lines ? (
                <div className="mt-2 ml-[4.5rem] flex flex-col">
                  {Array.from({ length: Math.min(p.answerLines, 6) }, (_, i) => (
                    <div key={i} className="answer-line" />
                  ))}
                </div>
              ) : null}
            </div>
          ))}
    </div>
  );
}
