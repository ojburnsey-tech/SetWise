import "server-only";
import { sql } from "drizzle-orm";
import { after } from "next/server";
import { db } from "@/lib/db";
import { operation } from "@/lib/db/app-schema";

export function downloadCounting() {
  return process.env.SETWISE_COUNT_DOWNLOADS === "on";
}

export function downloadKey(day: Date) {
  return "activity:paper-download:" + day.toISOString().slice(0, 10);
}

export function countPaperDownload(request: Request, response: Response, now = new Date()) {
  if (!downloadCounting() || request.method !== "GET" || response.status !== 200) return response;
  if (!response.headers.get("content-disposition")?.startsWith("attachment;")) return response;
  const purpose = [request.headers.get("purpose"), request.headers.get("sec-purpose")].join(" ");
  if (/prefetch|prerender/i.test(purpose) || request.headers.has("next-router-prefetch")) return response;
  const day = new Date(now);
  day.setUTCHours(0, 0, 0, 0);
  try {
    after(async () => {
      try {
        await db.insert(operation).values({
          key: downloadKey(day),
          state: "paper-download",
          createdAt: day,
          units: 1,
        }).onConflictDoUpdate({
          target: operation.key,
          set: { units: sql`${operation.units} + 1` },
        });
      } catch {
        return;
      }
    });
  } catch {
    return response;
  }
  return response;
}
