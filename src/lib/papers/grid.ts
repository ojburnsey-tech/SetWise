import "server-only";
import { shortClassName } from "@/lib/class-colours";
import { libraryPapers, type LibraryView } from "@/lib/queries";
import { builtInTemplate } from "@/lib/templates";
import { paperHeading, paperMeta, paperNote } from "./summary";
import type { GridPaper } from "./types";

type Row = Awaited<ReturnType<typeof libraryPapers>>["papers"][number];

export function gridPaper(p: Omit<Row, "userId" | "found" | "stamp"> & Partial<Pick<Row, "found">>, shared = false): GridPaper {
  return {
    id: p.id,
    name: p.title,
    title: p.variant === "A" ? p.title : `${p.title}, version ${p.variant}`,
    heading: paperHeading(p.request),
    meta: paperMeta(p),
    note: paperNote(p.status),
    status: p.status,
    accent: builtInTemplate(p.templateId)?.accent ?? null,
    preview: p.preview,
    classId: p.classId,
    className: p.request.className ? shortClassName(p.request.className) : null,
    shared,
    found: p.found ? { number: p.found.number, text: p.found.text.slice(0, 4000) } : null,
  };
}

export async function libraryPage(userId: string, orgId: string | null | undefined, view: LibraryView) {
  const { papers, next } = await libraryPapers(userId, orgId, view);
  return { papers: papers.map((p) => gridPaper(p, p.userId !== userId)), next };
}
