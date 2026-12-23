import { connection } from "next/server";
import { deliverPending, sendReminders, settleRefunds } from "@/lib/contracts";
import { removeExpired } from "@/lib/retention";
import { stripeConfigured } from "@/lib/stripe";

export const maxDuration = 300;

export async function GET(req: Request) {
  await connection();
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Not allowed", { status: 401 });
  const refunds = stripeConfigured() ? await settleRefunds() : null;
  const reminders = stripeConfigured() ? await sendReminders() : 0;
  const notices = await deliverPending();
  const removed = await removeExpired();
  const healthy = !refunds?.waiting && !notices.waiting;
  return Response.json({ refunds, reminders, notices, removed }, { status: healthy ? 200 : 500, headers: { "cache-control": "no-store" } });
}
