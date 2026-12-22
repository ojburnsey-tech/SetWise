import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

const handler = toNextJsHandler(auth);

function internal(req: Request) {
  const path = decodeURIComponent(new URL(req.url).pathname).toLowerCase();
  return path.split("/").includes("organization");
}

export async function GET(req: Request) {
  return internal(req) ? new Response(null,{status:404}) : handler.GET(req);
}

export async function POST(req: Request) {
  return internal(req) ? new Response(null,{status:404}) : handler.POST(req);
}
