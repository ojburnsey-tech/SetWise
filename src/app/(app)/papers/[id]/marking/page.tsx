import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { PageTitle } from "@/components/ui/panel";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { markingPack, prompts, registerSize, responseLines, sheetsFor, tableRows, type MarkingPart, type Sheet } from "@/lib/studio/marking";
import { digest } from "@/lib/studio/papers";
import "./print.css";

export const metadata = { title: "Marking pack" };

function Downloads({ url, part }: { url: string; part: MarkingPart }) {
  const label = { marks: "Mark sheet", feedback: "Feedback sheet", both: "Whole pack" }[part];
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      {(["pdf", "docx"] as const).map(format => {
        const title = format === "pdf" ? "PDF" : "Word";
        return (
          <a key={format} className={buttonClass(part === "both" && format === "pdf" ? "solid" : "outline")}
            download href={url + "&part=" + part + "&format=" + format} aria-label={label + " " + title}>
            {part === "both" && "Whole pack "}{title}
          </a>
        );
      })}
    </div>
  );
}

function BlankSheet({ sheet, title, unit }: { sheet: Sheet; title: string; unit: string }) {
  return (
    <article aria-label={sheet.heading} className="marking-sheet mb-5 rounded-xl bg-white px-4 py-5 shadow-sm sm:p-8">
      <h3 className="mb-1 hidden font-semibold text-ink-hover print:block">{sheet.heading}</h3>
      <p className="paper-heading font-semibold">{title}</p>
      <p className="paper-heading mb-4 text-sm text-text-2">{unit}</p>
      {sheet.tables.map((grid, i) => {
        const [headers, ...rows] = tableRows(grid, sheet.kind);
        const wide = headers.length > 5 && headers.some(cell => cell.split("\n")[0].length > 5 && cell !== "Question");
        return (
          <div key={i} className="mb-2 overflow-auto" tabIndex={wide ? 0 : undefined} role={wide ? "region" : undefined}
            aria-label={wide ? "Scroll for more marks from " + grid.columns[0].label : undefined}>
            <table className={"w-full table-fixed border-collapse text-center text-xs sm:text-sm " + (wide ? "min-w-[490px]" : "")}>
              <caption className="sr-only">{sheet.heading} from {grid.columns[0].label}</caption>
              <thead className="bg-ink-soft">
                <tr>{headers.map((cell, k) => <th key={k} scope="col" className="border border-slate-400 py-1 whitespace-pre-line">{cell === "Question" ? "Part" : cell}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map(([label, ...cells], j) => (
                  <tr key={j} className={j < 3 ? "" : "hidden print:table-row"}>
                    <th scope="row" className="h-8 border border-slate-400 font-normal">{label}</th>
                    {cells.map((_, k) => <td key={k} className="border border-slate-400" />)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
      {sheet.kind === "marks" ? <p className="text-sm text-text-3 print:hidden">Showing 3 of {registerSize} rows</p> :
        prompts.map((label, i) => (
          <div key={i} className="my-4">
            <h4 className="font-semibold">{label}</h4>
            {Array.from({ length: responseLines(sheet)[i] }, (_, j) =>
              <div key={j} className={"answer-line " + (j >= 2 ? "hidden print:block" : "")} />)}
          </div>
        ))}
    </article>
  );
}

export default async function Marking({ params }: { params: Promise<{ id: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { paper } = await getPaperFor(id, user.id, dept?.org.id);
  if (!paper.content || paper.status !== "ready") notFound();
  const back = <Link href={"/papers/" + id} className="mb-4 inline-block font-semibold underline underline-offset-4">Back to paper</Link>;
  let pack;
  try {
    pack = markingPack({ ...paper.content, title: paper.title }, paper.variant);
  } catch {
    return <>{back}<PageTitle title="Marking pack" /><Notice>Check the question numbers and marks on the paper first.</Notice></>;
  }
  const url = "/api/papers/" + id + "/marking?v=" + digest([paper.title, paper.content, paper.variant]);
  return (
    <div className="marking-pack mx-auto max-w-3xl">
      <div className="print:hidden">
        {back}
        <PageTitle title="Marking pack" lede={pack.title + " · " + pack.total + " marks"} />
        <Downloads url={url} part="both" />
        <p className="mt-4 text-text-2">Print the blank sheets or edit your Word copy offline. SetAndMark never collects pupil names, marks or feedback here.</p>
      </div>
      {(["marks", "feedback"] as const).map(part => (
        <section key={part}>
          <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div>
              <h2 className="text-xl font-semibold">{part === "marks" ? "Mark sheet" : "Feedback sheet"}</h2>
              <p className="text-sm text-text-2">{part === "marks" ? "Use register numbers for up to " + registerSize + " pupils." : "Print one copy per pupil."}</p>
            </div>
            <Downloads url={url} part={part} />
          </div>
          {sheetsFor(pack, part).map(sheet => <BlankSheet key={sheet.heading} sheet={sheet} title={pack.title} unit={pack.unit} />)}
        </section>
      ))}
    </div>
  );
}
