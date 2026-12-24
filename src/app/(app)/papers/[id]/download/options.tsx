"use client";

import { useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { Check } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";

export function DownloadOptions({ id, paperOnly, noScheme }: { id: string; paperOnly: boolean; noScheme: boolean }) {
  const [format, setFormat] = useState("pdf");
  const [what, setWhat] = useState("paper");
  const [large, setLarge] = useState(false);
  const href = `/api/papers/${id}/file?format=${format}&what=${paperOnly || noScheme ? "paper" : what}${large ? "&large=1" : ""}`;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">File</span>
        <Segmented
          label="File type"
          value={format}
          onChange={setFormat}
          options={[
            { value: "pdf", label: "PDF, ready to print" },
            { value: "docx", label: "Word, to edit" },
          ]}
        />
      </div>
      {paperOnly ? <p>The mark scheme is being held back.</p> : noScheme ? <p>This paper has no mark scheme.</p> : (
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">What to include</span>
        <Segmented
          label="What to include"
          value={what}
          onChange={setWhat}
          options={[
            { value: "paper", label: "Question paper" },
            { value: "markscheme", label: "Mark scheme" },
            { value: "both", label: "Both" },
          ]}
        />
      </div>
      )}
      <Check checked={large} onChange={(e) => setLarge(e.target.checked)} label="Enlarged copy for access arrangements (larger text)" />
      <a href={href} className={buttonClass("solid", "lg")} download>
        Download {format === "pdf" ? "PDF" : "Word file"}
      </a>
      <p className="m-0 text-[13px] text-text-3">Prints on A4. Downloading is always free.</p>
    </div>
  );
}
