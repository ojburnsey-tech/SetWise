import { libraryPage } from "@/lib/papers/grid";
import { getDepartment, getSession } from "@/lib/session";

export async function GET(request: Request) {
  const session = await getSession();
  const headers = { "cache-control": "private, no-store" };
  if (!session) return Response.json({ error: "signed-out" }, { status: 401, headers });
  const dept = await getDepartment(session.user.id);
  const asked = new URL(request.url).searchParams;
  const classId = asked.get("class");
  const page = await libraryPage(session.user.id, dept?.org.id, {
    q: asked.get("q") ?? undefined,
    scope: asked.get("scope") ?? undefined,
    classId: classId && /^[\w-]{1,128}$/.test(classId) ? classId : null,
    after: asked.get("after"),
  });
  return Response.json(page, { headers });
}
