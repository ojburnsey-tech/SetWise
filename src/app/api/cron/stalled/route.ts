import { connection } from "next/server";
import { sweepStalled } from "@/lib/papers/stalled";

export const maxDuration = 300;

export async function GET(req: Request) {
  await connection();
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Not allowed", { status: 401 });
  const failed = await sweepStalled();
  return Response.json({ failed }, { headers: { "cache-control": "no-store" } });
}
