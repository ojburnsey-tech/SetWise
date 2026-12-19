import Link from "next/link";
import { KIND_LABEL, type PaperRequest } from "@/lib/papers/types";

function when(d: Date) {
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (days < 1) return "today";
  if (days < 2) return "yesterday";
  if (days < 7) return d.toLocaleDateString("en-GB", { weekday: "long" });
  if (days < 14) return "last week";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function PaperRow({ p }: { p: { id: string; title: string; status: string; request: PaperRequest; createdAt: Date; variant: string } }) {
  const ready = p.status === "ready";
  return (
    <li className="flex flex-wrap items-center gap-3 border-t border-line py-3 first:border-t-0">
      <span aria-hidden="true" className="flex h-10 w-8 shrink-0 flex-col gap-[3px] rounded-[3px] bg-white p-1.5 shadow-[0_0_0_1px_rgb(21_23_28/0.1)]">
        <i className="h-[2px] w-full bg-[#D5D9E0]" />
        <i className="h-[2px] w-4/5 bg-[#D5D9E0]" />
        <i className="h-[2px] w-full bg-[#D5D9E0]" />
      </span>
      <Link href={`/papers/${p.id}`} className="min-w-0 flex-1 text-text no-underline">
        <span className="block truncate font-semibold">
          {p.title}
          {p.variant !== "A" ? ` · Version ${p.variant}` : ""}
        </span>
        <span className="block text-[13px] text-text-3">
          {[p.request.className, KIND_LABEL[p.request.kind], `${p.request.marks} marks`, when(p.createdAt)].filter(Boolean).join(" · ")}
        </span>
      </Link>
      {ready ? (
        <span className="flex gap-1">
          <a href={`/api/papers/${p.id}/file?format=pdf&what=paper`} className="rounded-lg px-2.5 py-1.5 text-sm font-semibold no-underline hover:bg-ink-soft">
            PDF
          </a>
          <a href={`/api/papers/${p.id}/file?format=docx&what=paper`} className="rounded-lg px-2.5 py-1.5 text-sm font-semibold no-underline hover:bg-ink-soft">
            Word
          </a>
        </span>
      ) : (
        <span className="text-sm text-text-3">{p.status === "failed" ? "Didn't finish" : "Being written…"}</span>
      )}
    </li>
  );
}
