import "server-only";
import { randomInt } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { paper, printedCopy } from "@/lib/db/app-schema";
import { digest } from "@/lib/studio/papers";
import { CODE_LETTERS, CODE_LENGTH, printTitle, spokenCode } from "./code";
import type { PaperContent } from "./types";

type Row = Pick<typeof paper.$inferSelect, "id" | "title" | "variant"> & { content: PaperContent };

export function asPrinted(row: Omit<Row, "id">): PaperContent {
  return {
    ...row.content,
    title: printTitle(row.title, row.variant),
    questions: row.content.questions.map(({ id, check, ...q }) => {
      void id;
      void check;
      return { ...q, parts: q.parts.map(({ originalText, ...part }) => {
        void originalText;
        return part;
      }) };
    }),
  };
}

function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, sorted(v)]));
}

export const printRevision = (content: PaperContent) => digest(sorted(content));

const newCode = () => Array.from({ length: CODE_LENGTH }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join("");

export async function codeOf(row: Row) {
  const [kept] = await db.select({ code: printedCopy.code }).from(printedCopy)
    .where(and(eq(printedCopy.paperId, row.id), eq(printedCopy.revision, printRevision(asPrinted(row)))));
  return kept?.code ?? null;
}

export async function keepPrinted(row: Row): Promise<string> {
  const content = asPrinted(row);
  const revision = printRevision(content);
  for (let go = 0; go < 6; go++) {
    const prior = await codeOf(row);
    if (prior) return prior;
    const [kept] = await db.insert(printedCopy).values({ code: newCode(), paperId: row.id, revision, content })
      .onConflictDoNothing().returning({ code: printedCopy.code });
    if (kept) return kept.code;
  }
  throw new Error("No code was free");
}

export async function findPrinted(code: string) {
  const [found] = await db.select({ code: printedCopy.code, content: printedCopy.content, revision: printedCopy.revision, createdAt: printedCopy.createdAt, paperId: printedCopy.paperId })
    .from(printedCopy).where(eq(printedCopy.code, code));
  return found ?? null;
}

export function footnote(variant: string, code: string | null) {
  return [variant === "A" ? "" : `Version ${variant}`, code ? `Code ${spokenCode(code)}` : ""].filter(Boolean).join("   ·   ");
}
