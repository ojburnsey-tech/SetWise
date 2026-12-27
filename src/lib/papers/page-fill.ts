const SPARSE = 0.4;
const SCRAP = 0.15;

export const fillHeader = (sheets: { filled: number }[]) => sheets.map((sheet) => Math.round(Math.min(1, sheet.filled) * 100)).join(",");

export function readFill(header: string | null) {
  return header && /^\d{1,3}(,\d{1,3})*$/.test(header) ? header.split(",").map((value) => Number(value) / 100) : [];
}

export type PageNote = { page: number; text: string };

export function pageNotes(filled: number[], { fit, starts }: { fit: boolean; starts: number[] }): PageNote[] {
  const last = filled.length - 1;
  const gaps = filled.flatMap((share, i) => (i > 0 && i < last && share > 0 && share < SPARSE ? [i + 1] : []));
  const why = starts.length && !fit ? "A question set to start on a new page may be the reason." : fit ? "Another design may suit this paper better." : "What comes next needed more room. Fit to fewer pages may close the gap.";
  const notes = gaps.map((page) => ({ page, text: `Page ${page} is mostly empty. ${why}` }));
  if (last > 0 && filled[last] > 0 && filled[last] < SCRAP) notes.push({ page: last + 1, text: `The last page has only a few lines on it.${fit ? "" : " Fit to fewer pages may save a sheet."}` });
  return notes;
}
