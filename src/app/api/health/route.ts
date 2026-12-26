import { connection } from "next/server";
import { health } from "@/lib/ops/health";

export async function GET() {
  await connection();
  const result = await health();
  return Response.json(result, { status: result.ok ? 200 : 503, headers: { "cache-control": "no-store" } });
}
