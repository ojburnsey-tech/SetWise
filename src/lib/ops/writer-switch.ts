import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { operation } from "@/lib/db/app-schema";

const KEY = "writer-switch";

export const PAUSED_MESSAGE = "Paper writing is paused for now. No credits have been used. Your saved papers still open and download as normal.";

export async function writerPaused() {
  if (process.env.AI_DISABLED === "1") return true;
  const [row] = await db.select({ state: operation.state }).from(operation).where(eq(operation.key, KEY));
  return row?.state === "off";
}

export async function setWriter(on: boolean) {
  const state = on ? "on" : "off";
  await db.insert(operation).values({ key: KEY, state }).onConflictDoUpdate({ target: operation.key, set: { state, createdAt: new Date() } });
}
