import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { pocketFor } from "@/lib/phone/pocket-papers";

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  const quiet = { "cache-control": "private, no-store" };
  if (!session) return Response.json({ error: "signed-out" }, { status: 401, headers: quiet });
  const pocket = await pocketFor(session.user.id);
  if (new URL(request.url).searchParams.get("have") === pocket.version) return new Response(null, { status: 204, headers: quiet });
  return Response.json(pocket, { headers: quiet });
}
