import "server-only";
import type { PaperContent } from "@/lib/papers/types";
import { markingPdf, markingWord } from "@/lib/export/marking";
import { markingPack } from "./marking";
import { fileResponse } from "./download";

export async function markingFile(paper: PaperContent, query: URLSearchParams, variant: string) {
  const format = query.get("format") === "docx" ? "docx" : "pdf";
  const part = query.get("part") ?? "both";
  const headers = { "cache-control": "private, no-store" };
  if (part !== "marks" && part !== "feedback" && part !== "both") {
    return new Response("Choose the mark sheet, feedback sheet or both.", { status: 400, headers });
  }
  let pack;
  try {
    pack = markingPack(paper, variant);
  } catch {
    return new Response("Check the question numbers and marks on the paper first.", { status: 409, headers });
  }
  const bytes = format === "pdf" ? await markingPdf(pack, part) : await markingWord(pack, part);
  const suffix = { both: "marking pack", marks: "mark sheet", feedback: "feedback sheet" }[part];
  return fileResponse(bytes, format, suffix + " - " + pack.title);
}
