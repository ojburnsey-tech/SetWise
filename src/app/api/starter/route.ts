import { starterPdf, starterWord } from "@/lib/export/starter";
import { getSession } from "@/lib/session";
import { orderFor, starterFor } from "@/lib/starters";
import { starterRevision } from "@/lib/starters/revision";
import { fileResponse } from "@/lib/studio/download";

export const maxDuration = 60;

export async function GET(request: Request) {
  const headers = { "cache-control": "private, no-store" };
  const session = await getSession();
  if (!session) return new Response("Sign in first", { status: 401, headers });
  const query = new URL(request.url).searchParams;
  const set = starterFor(query.get("course") ?? "");
  if (!set) return new Response("Choose an available course.", { status: 404, headers });
  const order = orderFor(query.get("order") ?? "");
  const what = query.get("what");
  const format = query.get("format");
  if (!order || (what !== "questions" && what !== "answers") || (format !== "docx" && format !== "pdf") ||
    ["order","course","what","format","v"].some(key => query.getAll(key).length !== 1)) {
    return new Response("Choose a quiz and file type.", { status: 400, headers });
  }
  if (query.get("v") !== starterRevision(set)) {
    return new Response("The questions have changed. Reopen the quiz.", { status: 409, headers });
  }
  const bytes = format === "pdf" ? await starterPdf(set, order, what) : await starterWord(set, order, what);
  return fileResponse(bytes, format, (what === "answers" ? "Answers" : "Questions") + " - " + order.map(n => n+1).join("") + " - " + set.title);
}
