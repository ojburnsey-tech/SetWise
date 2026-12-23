import Link from "next/link";
import { Notice } from "@/components/ui/field";
import { Panel, PageTitle } from "@/components/ui/panel";
import { LEGAL_VERSION_LABEL, legalReady } from "@/lib/legal/identity";
import { blocks, spans } from "@/lib/legal/markdown";

function Inline({ text }: { text: string }) {
  return spans(text).map((s, i) => {
    if (s.href?.startsWith("/")) return <Link key={i} href={s.href}>{s.text}</Link>;
    if (s.href) return <a key={i} href={s.href}>{s.text}</a>;
    return s.bold ? <strong key={i} className="font-semibold text-text">{s.text}</strong> : <span key={i}>{s.text}</span>;
  });
}

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function LegalPage({ title, lede, source }: { title: string; lede: string; source: string }) {
  const content = blocks(source);
  const headings = content.flatMap((b) => (b.kind === "h2" ? [b.text] : []));
  return (
    <main className="pt-14">
      <PageTitle title={title} lede={lede} />
      <p className="-mt-3 mb-5 px-1 text-sm text-text-3">Version dated {LEGAL_VERSION_LABEL}</p>
      {legalReady() ? null : (
        <div className="mb-5 max-w-3xl">
          <Notice>This is a draft and isn&apos;t in force. The business details still need to be added.</Notice>
        </div>
      )}
      <nav aria-label="On this page" className="mb-5 max-w-3xl px-1 text-sm">
        <ol className="m-0 grid list-none gap-x-6 gap-y-1.5 p-0 sm:grid-cols-2">
          {headings.map((h) => (
            <li key={h}><a href={`#${slug(h)}`}>{h}</a></li>
          ))}
        </ol>
      </nav>
      <Panel className="flex max-w-3xl flex-col gap-4 text-text-2">
        {content.map((b, i) => {
          if (b.kind === "h2") return <h2 key={i} id={slug(b.text)} className="m-0 mt-3 scroll-mt-24 text-[19px] font-[650] text-text first:mt-0">{b.text}</h2>;
          if (b.kind === "h3") return <h3 key={i} className="m-0 text-[16px] font-[650] text-text">{b.text}</h3>;
          if (b.kind === "p") return <p key={i} className="m-0"><Inline text={b.text} /></p>;
          if (b.kind === "ul") {
            return (
              <ul key={i} className="m-0 grid list-disc gap-1.5 pl-5">
                {b.items.map((item, j) => <li key={j}><Inline text={item} /></li>)}
              </ul>
            );
          }
          return (
            <div key={i} className="overflow-x-auto" tabIndex={0} role="region" aria-label={b.head.join(", ")}>
              <table className="w-full min-w-[620px] border-collapse text-left text-[14px]">
                <thead>
                  <tr className="border-b border-line text-text-3">
                    {b.head.map((h) => <th key={h} scope="col" className="py-2 pr-3 font-semibold">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((row, j) => (
                    <tr key={j} className="border-b border-line align-top">
                      {row.map((cell, k) => <td key={k} className="py-2 pr-3"><Inline text={cell} /></td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </Panel>
    </main>
  );
}
