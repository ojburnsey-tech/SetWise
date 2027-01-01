import "server-only";
import { and, desc, eq, inArray } from "drizzle-orm";
import { generateRequestDetails } from "web-push";
import * as z from "zod/v4";
import { db } from "@/lib/db";
import { phonePush } from "@/lib/db/app-schema";
import { appUrl, supportEmail } from "@/lib/site";

const SERVICES = ["fcm.googleapis.com", "updates.push.services.mozilla.com", "web.push.apple.com"];
const FAMILIES = [".push.apple.com", ".notify.windows.com", ".push.services.mozilla.com"];
const DEVICES = 10;
const WAIT_MS = 5000;
const DAY_SECONDS = 86400;

export type Note = { title: string; body: string; url: string };

export function pushServiceAllowed(address: string) {
  try {
    const url = new URL(address);
    return url.protocol === "https:" && !url.port && !url.username && (SERVICES.includes(url.hostname) || FAMILIES.some((family) => url.hostname.endsWith(family)));
  } catch {
    return false;
  }
}

const key = (length: number) => z.string().regex(/^[\w-]+={0,2}$/).refine((value) => Buffer.from(value, "base64url").length === length);
export const subscriptionInput = z.object({
  endpoint: z.string().max(2000).refine(pushServiceAllowed),
  keys: z.object({ p256dh: key(65), auth: key(16) }),
});

export function pushKeys() {
  const publicKey = process.env.PUSH_PUBLIC_KEY?.trim();
  const privateKey = process.env.PUSH_PRIVATE_KEY?.trim();
  return publicKey && privateKey ? { publicKey, privateKey } : null;
}

function subject() {
  const email = supportEmail();
  return email ? `mailto:${email}` : appUrl();
}

export async function addPhone(userId: string, input: z.infer<typeof subscriptionInput>) {
  const keys = { p256dh: input.keys.p256dh, auth: input.keys.auth };
  await db.insert(phonePush).values({ userId, endpoint: input.endpoint, ...keys })
    .onConflictDoUpdate({ target: phonePush.endpoint, set: { userId, ...keys } });
  const all = await db.select({ id: phonePush.id }).from(phonePush).where(eq(phonePush.userId, userId)).orderBy(desc(phonePush.createdAt), desc(phonePush.id));
  const extra = all.slice(DEVICES).map((row) => row.id);
  if (extra.length) await db.delete(phonePush).where(inArray(phonePush.id, extra));
}

export async function dropPhone(userId: string, endpoint: string) {
  await db.delete(phonePush).where(and(eq(phonePush.userId, userId), eq(phonePush.endpoint, endpoint)));
}

export async function notifyPhones(userId: string, note: Note) {
  const keys = pushKeys();
  if (!keys) return 0;
  const phones = await db.select().from(phonePush).where(eq(phonePush.userId, userId));
  const sent = await Promise.all(phones.map(async (phone) => {
    try {
      const ask = generateRequestDetails(
        { endpoint: phone.endpoint, keys: { p256dh: phone.p256dh, auth: phone.auth } },
        JSON.stringify(note),
        { vapidDetails: { subject: subject(), ...keys }, TTL: DAY_SECONDS, urgency: "high" },
      );
      const headers = Object.fromEntries(Object.entries(ask.headers).filter(([name]) => name !== "Content-Length").map(([name, value]) => [name, String(value)]));
      const response = await fetch(ask.endpoint, { method: "POST", headers, body: new Uint8Array(ask.body), redirect: "error", signal: AbortSignal.timeout(WAIT_MS) });
      if (response.status === 404 || response.status === 410) await db.delete(phonePush).where(eq(phonePush.id, phone.id));
      else if (!response.ok) console.warn(`[push] A notification was refused with ${response.status}`);
      return response.ok;
    } catch (error) {
      console.warn("[push] A notification didn't send:", error instanceof Error ? error.name : "unknown");
      return false;
    }
  }));
  return sent.filter(Boolean).length;
}
