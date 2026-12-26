import type { Metadata } from "next";
import Link from "next/link";
import { PaperGrid } from "@/components/library/paper-grid";
import { classColours, shortClassName } from "@/lib/class-colours";
import { networkOn } from "@/lib/network/flag";
import { paperHeading, paperMeta, paperNote } from "@/lib/papers/summary";
import { libraryPapers, listClasses } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { builtInTemplate } from "@/lib/templates";

export const metadata: Metadata = { title: "All papers" };

export default async function Library({ searchParams }: { searchParams: Promise<{ q?: string; scope?: string; class?: string }> }) {
  const { user, dept } = await requireTeacher();
  const sp = await searchParams;
  const [papers, classes] = await Promise.all([libraryPapers(user.id, dept?.org.id, { q: sp.q, scope: sp.scope }), listClasses(user.id)]);
  const colours = classColours(classes);
  const used = new Set(papers.map((p) => p.classId));
  return (
    <>
      <PaperGrid
        key={`${sp.scope ?? ""}|${sp.q ?? ""}|${sp.class ?? ""}`}
        papers={papers.map((p) => ({
          id: p.id,
          title: p.variant === "A" ? p.title : `${p.title}, version ${p.variant}`,
          heading: paperHeading(p.request),
          meta: paperMeta(p),
          note: paperNote(p.status),
          accent: builtInTemplate(p.templateId)?.accent ?? null,
          preview: p.preview,
          classId: p.classId,
          className: p.request.className ? shortClassName(p.request.className) : null,
          shared: p.userId !== user.id,
        }))}
        classes={classes.filter((c) => used.has(c.id) || c.id === sp.class).map((c) => ({ id: c.id, name: shortClassName(c.name), colour: colours.get(c.id)! }))}
        startClass={sp.class ?? null}
        q={sp.q ?? ""}
        scope={sp.scope ?? null}
        scopes={dept ? [{ value: "all", label: "All" }, { value: "mine", label: "Mine" }, { value: "department", label: dept.org.name }] : []}
      />
      {networkOn() ? (
        <p className="m-0 px-4 pb-28 sm:px-[clamp(28px,5.3vw,76px)] md:pb-12">
          <Link href="/teachers/shared">See papers from other teachers</Link>
        </p>
      ) : null}
    </>
  );
}
