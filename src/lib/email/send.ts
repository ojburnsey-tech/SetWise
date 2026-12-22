import "server-only";
import { Resend } from "resend";

export type OutgoingEmail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  devLink?: string;
};

const g = globalThis as unknown as { __setwiseOutbox?: OutgoingEmail[] };

export function devOutbox() {
  return (g.__setwiseOutbox ??= []);
}

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendEmail(email: OutgoingEmail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new Error("Email is unavailable");
    const box = devOutbox();
    box.unshift(email);
    box.length = Math.min(box.length, 20);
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
