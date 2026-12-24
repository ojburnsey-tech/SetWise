import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Panel, PageTitle } from "@/components/ui/panel";
import { networkOn } from "@/lib/network/flag";
import { KIND_LABEL } from "@/lib/papers/types";
import { libraryPapers } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Library" };

export default async function Library({ searchParams }: { searchParams: Promise<{ q?: string; scope?: string }> }) {
  const { user, dept } = await requireTeacher();
  const sp = await searchParams;
  const papers = await libraryPapers(user.id, dept?.org.id, { q: sp.q, scope: sp.scope });
  const scopes = dept ? [["all", "All"], ["mine", "Mine"], ["department", dept.org.name]] : [];
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle title="Library" lede="Every paper you've made, and the ones your department shares." />
        <div className="mb-6 flex flex-wrap gap-2">
          {networkOn() ? <ButtonLink href="/teachers/shared" variant="outline">From other teachers</ButtonLink> : null}
          <ButtonLink href="/library/starter" variant="outline">10-minute quiz</ButtonLink>
          <ButtonLink href="/library/questions" variant="outline">Question bank</ButtonLink>
          <ButtonLink href="/papers/new">Create a paper</ButtonLink>
        </div>
      </div>
      <form className="mb-4 flex flex-wrap items-center gap-2" role="search">
        <div className="w-full max-w-sm">
          <Input name="q" defaultValue={sp.q} placeholder="Search by title" aria-label="Search papers by title" />
        </div>
        {sp.scope ? <input type="hidden" name="scope" value={sp.scope} /> : null}
        <button type="submit" className={buttonClass("quiet", "md")}>
          Search
        </button>
        {scopes.length ? (
          <nav aria-label="Whose papers" className="ml-auto flex gap-1 rounded-[13px] bg-[rgb(21_23_28/0.06)] p-[3px]">
            {scopes.map(([v, l]) => {
              const on = (sp.scope ?? "all") === v;
              return (
                <Link key={v} href={`/library?scope=${v}${sp.q ? `&q=${encodeURIComponent(sp.q)}` : ""}`} aria-current={on ? "page" : undefined} className={`rounded-[10px] px-3.5 py-2 text-sm no-underline ${on ? "bg-white font-semibold text-text shadow-[0_1px_3px_rgb(20_30_60/0.12)]" : "text-text-2"}`}>
                  {l}
                </Link>
              );
            })}
          </nav>
        ) : null}
      </form>
      <Panel className="p-0">
        {papers.length ? (
          <table className="w-full border-separate border-spacing-0 overflow-clip text-[15px]">
            <thead>
              <tr>
                <th scope="col" className="w-[46%] px-5 py-3 text-left text-[13px] font-semibold text-text-3">
                  Title
                </th>
                <th scope="col" className="hidden w-[18%] px-3 py-3 text-left text-[13px] font-semibold text-text-3 sm:table-cell">
                  Class
                </th>
                <th scope="col" className="hidden w-[14%] px-3 py-3 text-left text-[13px] font-semibold text-text-3 md:table-cell">
                  Type
                </th>
                <th scope="col" className="w-[10%] px-3 py-3 text-right text-[13px] font-semibold text-text-3">
                  Marks
                </th>
                <th scope="col" className="w-[12%] px-5 py-3 text-right text-[13px] font-semibold text-text-3">
                  Made
                </th>
              </tr>
            </thead>
            <tbody>
              {papers.map((p) => (
                <tr key={p.id}>
                  <th scope="row" className="border-t border-line px-5 py-3 text-left font-normal">
                    <Link href={`/papers/${p.id}`} className="font-semibold text-text no-underline hover:underline">
                      {p.title}
                      {p.variant !== "A" ? ` · Version ${p.variant}` : ""}
                    </Link>
                    {p.userId !== user.id ? <span className="block text-[13px] text-text-3">Shared by a colleague</span> : null}
                    {p.status !== "ready" ? <span className="block text-[13px] text-text-3">{p.status === "failed" ? "Didn't finish" : "Being written"}</span> : null}
                  </th>
                  <td className="hidden border-t border-line px-3 py-3 text-text-2 sm:table-cell">{p.request.className ?? "—"}</td>
                  <td className="hidden border-t border-line px-3 py-3 text-text-2 md:table-cell">{KIND_LABEL[p.request.kind]}</td>
                  <td className="border-t border-line px-3 py-3 text-right tabular-nums">{p.content?.totalMarks ?? p.request.marks}</td>
                  <td className="border-t border-line px-5 py-3 text-right text-text-2">{p.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="m-0 p-6 text-text-2">{sp.q ? `Nothing called "${sp.q}" yet.` : "No papers yet. Your first one takes about two minutes."}</p>
        )}
      </Panel>
    </>
  );
}
