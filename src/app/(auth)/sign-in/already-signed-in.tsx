import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export async function AlreadySignedIn() {
  const s = await getSession();
  if (s) redirect("/dashboard");
  return null;
}
