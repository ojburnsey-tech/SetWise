"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { setTemplate } from "@/app/actions/papers";
import { PaperScreen } from "@/components/papers/paper-screen";
import { DesignChooser } from "@/components/papers/preview/design-chooser";
import { PdfPage } from "@/components/papers/preview/pdf-page";
import { usePdf } from "@/components/papers/preview/use-pdf";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { PageControls, type PageSetup } from "@/components/papers/preview/page-controls";
import { pageNotes } from "@/lib/papers/page-fill";
import type { PaperRequest } from "@/lib/papers/types";
import type { TemplateChoice } from "@/lib/studio/template-choices";

type Props = {
  paper: { id: string; title: string; variant: string; request: PaperRequest };
  subject: string;
  designs: TemplateChoice[];
  chosen: string;
  hasScheme: boolean;
  pages: PageSetup | null;
};

export function Preview({ paper, subject, designs, chosen, hasScheme, pages: setup }: Props) {
  const router = useRouter();
  const [what, setWhat] = useState("paper");
  const [design, setDesign] = useState(chosen);
  const [unsaved, setUnsaved] = useState("");
  const sheets = useRef<HTMLDivElement>(null);
  const wanted = useRef(chosen);
  const saved = useRef(chosen);
  const saving = useRef<Promise<void> | null>(null);
  const url = `/api/papers/${paper.id}/file?format=pdf&preview=1${setup ? `&v=${setup.version.slice(0, 12)}` : ""}&what=${what}${designs.length ? `&design=${encodeURIComponent(design)}` : ""}`;
  const { pages, problem, busy, retry } = usePdf(url);
  const name = designs.find((d) => d.id === design)?.name;
  const noun = what === "paper" ? "Question paper" : "Mark scheme";

  const notes = setup && what === "paper" && pages && !busy ? pageNotes(pages.filled, setup) : [];

  function showPage(page: number) {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sheets.current?.children[page - 1]?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  }

  async function save() {
    while (wanted.current !== saved.current) {
      const next = wanted.current;
      const error = await setTemplate(paper.id, next).then((r) => r.error, () => "That design couldn't be saved. Check your connection, then choose it again.");
      if (!error) saved.current = next;
      else if (wanted.current === next) {
        wanted.current = saved.current;
        setDesign(saved.current);
        setUnsaved(error);
      }
    }
  }

  function choose(next: string) {
    wanted.current = next;
    setDesign(next);
    setUnsaved("");
    saving.current ??= save().finally(() => { saving.current = null; });
  }

  async function download(event: React.MouseEvent) {
    if (!saving.current) return;
    event.preventDefault();
    await saving.current;
    if (wanted.current === design) router.push(`/papers/${paper.id}/download`);
  }

  const status = problem ? "" : busy ? (pages ? "Updating the pages" : "Preparing the pages") : `${pages?.sizes.length} ${pages?.sizes.length === 1 ? "page" : "pages"}${name ? ` in ${name}` : ""}`;

  return (
    <PaperScreen paper={paper} title="Preview" lede={designs.length ? "These are the pages that will print. Choose a design and it's saved for you." : "These are the pages that will print."}
      width={designs.length ? "max-w-[1120px]" : "max-w-[808px]"} className={designs.length ? "max-lg:pb-64!" : ""}
      bar={<ButtonLink href={`/papers/${paper.id}/download`} className="h-10! px-4! text-sm!" onClick={download}>Download</ButtonLink>}>
      <div className={designs.length ? "lg:grid lg:grid-cols-[minmax(0,760px)_minmax(0,1fr)] lg:items-start lg:gap-7" : ""}>
        <div className="mx-auto w-full max-w-[760px] min-w-0">
          <div className="mb-4 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2">
            {hasScheme ? (
              <Segmented label="Pages to show" value={what} onChange={setWhat} options={[{ value: "paper", label: "Question paper" }, { value: "markscheme", label: "Mark scheme" }]} />
            ) : null}
            <p role="status" className="m-0 text-sm text-text-2">{status}</p>
          </div>
          {setup && what === "paper" ? <PageControls id={paper.id} setup={setup} count={busy || !pages ? null : pages.sizes.length} /> : null}
          {notes.length ? (
            <ul role="status" className="m-0 mb-4 grid list-none gap-1 rounded-2xl bg-warn-bg px-4 py-2 text-sm text-warn-ink">
              {notes.map(({ page, text }) => (
                <li key={page} className="flex items-center justify-between gap-3">
                  <span>{text}</span>
                  <button type="button" onClick={() => showPage(page)} aria-label={`Show page ${page}`} className="sw-press min-h-9 shrink-0 rounded-full px-3 font-semibold hover:bg-white/60">Show</button>
                </li>
              ))}
            </ul>
          ) : null}
          {unsaved ? <div className="mb-4"><Notice tone="danger">{unsaved}</Notice></div> : null}
          {problem ? (
            <div className="mb-4 grid justify-items-start gap-3">
              <Notice tone="danger">{problem}</Notice>
              <Button type="button" variant="outline" onClick={retry}>Try again</Button>
            </div>
          ) : null}
          {pages ? (
            <div ref={sheets} aria-busy={busy} className={`grid gap-5 transition-opacity duration-200 ${busy || problem ? "opacity-45" : ""}`}>
              {pages.sizes.map((_, index) => (
                <PdfPage key={index} pages={pages} index={index} label={`${noun}, page ${index + 1} of ${pages.sizes.length}`} />
              ))}
            </div>
          ) : problem ? null : (
            <div aria-hidden="true" className="aspect-[1/1.414] w-full bg-white p-[8%] shadow-[0_1px_2px_rgb(20_30_60/0.08),0_12px_32px_rgb(20_30_60/0.1)]">
              <div className="h-[3%] w-1/2 animate-pulse rounded bg-black/8 motion-reduce:animate-none" />
              <div className="mt-[4%] h-[1.5%] w-4/5 animate-pulse rounded bg-black/6 motion-reduce:animate-none" />
              <div className="mt-[2%] h-[1.5%] w-3/5 animate-pulse rounded bg-black/6 motion-reduce:animate-none" />
            </div>
          )}
        </div>
        {designs.length ? (
          <section aria-label="Choose a design" className="z-30 overflow-hidden rounded-[22px] bg-white max-lg:fixed max-lg:inset-x-3 max-lg:bottom-[88px] max-lg:shadow-[0_8px_30px_rgb(20_30_60/0.18)] md:max-lg:bottom-3 lg:sticky lg:top-24">
            <h2 className="m-0 hidden px-5 pt-5 text-[17px] font-semibold lg:block">Design</h2>
            <DesignChooser designs={designs} subject={subject} value={design} onChange={choose} />
          </section>
        ) : null}
      </div>
    </PaperScreen>
  );
}
