import "server-only";
import { cookies } from "next/headers";
import { Resend } from "resend";

export type OutgoingEmail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  devLink?: string;
  devCode?: string;
};

type DevLink = { to: string; devLink: string; devCode?: string; expires: number };
const g = globalThis as unknown as { __setwiseLinks?: Map<string, DevLink> };
const cookieName = "setwise-local-link";
const lifetime = 900;

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function browserLink() {
  if (process.env.NODE_ENV === "production" || emailConfigured()) return null;
  const key = (await cookies()).get(cookieName)?.value;
  const link = key && g.__setwiseLinks?.get(key);
  return link && link.expires > Date.now() ? link : null;
}

export async function sendEmail(email: OutgoingEmail, signIn = false) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new Error("Email is unavailable");
    if (signIn && email.devLink) {
      const links = (g.__setwiseLinks ??= new Map<string, DevLink>());
      for (const [id, value] of links) if (value.expires <= Date.now() || links.size >= 20) links.delete(id);
      const id = crypto.randomUUID();
      links.set(id, { to: email.to, devLink: email.devLink, devCode: email.devCode, expires: Date.now() + lifetime * 1000 });
      (await cookies()).set(cookieName, id, { maxAge: lifetime, sameSite: "lax", httpOnly: true, path: "/check-email" });
    }
    return;
  }
  const resend = new Resend(key);
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM ?? "Setwise <hello@example.com>",
    to: email.to,
    subject: email.subject,
    html: email.html,
    text: email.text,
  });
  if (error) throw new Error("Email delivery failed");
}
