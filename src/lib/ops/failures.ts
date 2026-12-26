import "server-only";
import { and, count, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { paper } from "@/lib/db/app-schema";
import { alertAdmins } from "./alerts";

const HOUR = 3600000;
const LIMIT = 3;

export async function watchFailures(now = new Date()) {
  try {
    const [recent] = await db.select({ n: count() }).from(paper).where(and(eq(paper.status, "failed"), gte(paper.updatedAt, new Date(now.getTime() - HOUR))));
    if (recent.n >= LIMIT) await alertAdmins("papers-failing", { title: "Several papers have failed", lines: [`${recent.n} papers didn't finish in the last hour. Credits were returned.`, "Check whether Claude has an outage. If it carries on, pause paper writing until it's fixed."] }, now);
  } catch {
    console.error("[alert] Could not count failed papers");
  }
}
