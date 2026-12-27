import "server-only";
import { and, desc, eq, lt, notLike, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { creditEvent, paper } from "@/lib/db/app-schema";
import { printTitle } from "@/lib/papers/code";
import { KIND_LABEL, type PaperKind } from "@/lib/papers/types";
import { weekStart } from "@/lib/credits";

export type CreditLine = {
  id: string;
  at: Date;
  week: string;
  action: string;
  credits: number;
  outcome: "used" | "returned" | "working" | "free";
  why?: string;
  school: boolean;
  paper: { title: string; href: string | null } | null;
};

const WHY: Record<string, string> = {
  "refund:failed": "The paper couldn’t be finished",
  "refund:stalled": "The paper took too long",
  "refund:remake": "The new question couldn’t be finished",
};

function actionOf(reason: string) {
  if (reason === "version-b") return "Made another version";
  if (reason === "remake") return "Remade a question";
  if (reason === "reported-remake") return "Remade a question you reported";
  const kind = reason.startsWith("paper:") ? KIND_LABEL[reason.slice(6) as PaperKind] : undefined;
  return kind ? `Made a ${kind.toLowerCase()}` : "Used credits";
}

function readCursor(value: string | undefined) {
  const [time, id] = value?.split("~") ?? [];
  const at = new Date(Number(time));
  return id && time && Number.isFinite(at.getTime()) ? { at, id } : null;
}

export async function creditHistory(userId: string, before?: string, size = 40): Promise<{ lines: CreditLine[]; next: string | null }> {
  const from = readCursor(before);
  const time = sql`date_trunc('milliseconds', ${creditEvent.createdAt})`;
  const refunded = sql<string | null>`(select back.reason from credit_event back where back.id = 'refund:' || ${creditEvent.id} and back.user_id = ${userId})`;
  const rows = await db.select({ event: creditEvent, title: paper.title, variant: paper.variant, status: paper.status, refunded })
    .from(creditEvent)
    .leftJoin(paper, and(eq(paper.id, creditEvent.paperId), eq(paper.userId, userId)))
    .where(and(
      eq(creditEvent.userId, userId),
      notLike(creditEvent.reason, "refund:%"),
      from ? or(lt(time, sql`${from.at.toISOString()}::timestamp`), and(sql`${time} = ${from.at.toISOString()}::timestamp`, lt(creditEvent.id, from.id))) : undefined,
    ))
    .orderBy(desc(time), desc(creditEvent.id)).limit(size + 1);
  const page = rows.slice(0, size);
  const last = rows.length > size ? page.at(-1)! : null;
  return {
    next: last ? `${last.event.createdAt.getTime()}~${last.event.id}` : null,
    lines: page.map(({ event, title, variant, status, refunded: back }) => {
      const binned = status === "deleted";
      return {
        id: event.id,
        at: event.createdAt,
        week: weekStart(event.createdAt).toISOString(),
        action: actionOf(event.reason),
        credits: event.amount,
        outcome: back ? "returned" : event.pending || status === "queued" || status === "generating" ? "working" : event.amount ? "used" : "free",
        why: back ? WHY[back] ?? "Something went wrong" : undefined,
        school: Boolean(event.organizationId),
        paper: title === null ? (event.paperId ? { title: "A paper you’ve deleted", href: null } : null)
          : { title: printTitle(title, variant ?? "A"), href: binned ? "/library/deleted" : `/papers/${event.paperId}` },
      };
    }),
  };
}
