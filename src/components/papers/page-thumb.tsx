import type { PagePreview } from "@/lib/papers/types";

export function PageThumb({ title, heading, preview, accent, note }: { title: string; heading: string; preview: PagePreview | null; accent?: string | null; note?: string | null }) {
  return (
    <span aria-hidden="true" className="page-thumb relative block overflow-hidden bg-white text-left text-[#111]">
      {accent && accent !== "#111111" ? <span className="absolute inset-x-0 top-0 h-[2.4cqw]" style={{ background: accent }} /> : null}
      <span className="block px-[8cqw] pt-[8.5cqw] text-[2.7cqw] leading-[1.5]">
        <span className="block font-bold">{heading}</span>
        <span className="mt-[0.6cqw] block text-[4.6cqw] leading-[1.2] font-bold">{title}</span>
        {preview ? (
          <span className="mt-[0.8cqw] block">
            Time: {preview.minutes} minutes. Total marks: {preview.marks}
          </span>
        ) : null}
        <span className="my-[2.6cqw] block h-[0.4cqw] bg-[#111]" />
        {note ? <span className="mt-[34cqw] block text-center font-sans text-[5.4cqw] font-semibold text-text-2">{note}</span> : null}
        {preview?.intro ? <span className="mb-[3cqw] line-clamp-5">{preview.intro}</span> : null}
        {preview?.questions.map((q) => (
          <span key={q.number} className="mb-[3cqw] block">
            <span className="flex gap-[2cqw]">
              <b className="w-[3cqw]">{q.number}</b>
              <span className="line-clamp-2 flex-1">{q.text}</span>
              <b>[{q.marks}]</b>
            </span>
            {Array.from({ length: Math.min(5, 1 + Math.ceil(q.marks / 3)) }, (_, i) => (
              <span key={i} className="ml-[5cqw] block h-[4.4cqw] border-b border-dotted border-[#aaa]" />
            ))}
          </span>
        ))}
      </span>
    </span>
  );
}
