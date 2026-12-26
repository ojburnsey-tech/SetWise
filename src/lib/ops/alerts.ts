import "server-only";
import { eq } from "drizzle-orm";
import { londonDay } from "@/lib/credits";
import { db } from "@/lib/db";
import { operation } from "@/lib/db/app-schema";
import { emailConfigured, sendEmail } from "@/lib/email/send";
import { alertEmail } from "@/lib/email/templates";
import { appUrl } from "@/lib/site";
import { adminEmails } from "./admins";

export type Alert = { title: string; lines: string[] };

const KEEP_DAYS = 7;

async function send({ title, lines }: Alert) {
  const message = alertEmail({ title, lines, url: `${appUrl()}/admin/status` });
  const results = await Promise.allSettled(adminEmails().map((to) => sendEmail({ to, ...message })));
  if (!results.some((r) => r.status === "fulfilled")) throw new Error("No alert was delivered");
}

export async function alertAdmins(key: string, alert: Alert, now = new Date()) {
  console.error("[alert]", alert.title);
  if (!adminEmails().length) return false;
  const id = `alert:${key}:${londonDay(now).toISOString().slice(0, 10)}`;
  try {
    const [first] = await db.insert(operation).values({ key: id, state: "alert", expiresAt: new Date(now.getTime() + KEEP_DAYS * 86400000) })
      .onConflictDoNothing().returning({ key: operation.key });
    if (!first) return false;
    try {
      await send(alert);
      return true;
    } catch {
      await db.delete(operation).where(eq(operation.key, id));
      console.error("[alert] The alert email could not be sent");
      return false;
    }
  } catch {
    console.error("[alert] The alert could not be recorded");
    return false;
  }
}

export async function sendTestAlert() {
  if (!emailConfigured() || !adminEmails().length) return false;
  return send({ title: "SetAndMark test alert", lines: ["Alerts are working. You'll get an email like this if something needs your attention."] }).then(() => true, () => false);
}
