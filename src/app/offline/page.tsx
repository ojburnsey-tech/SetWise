import type { Metadata } from "next";
import { KeptPapers } from "@/components/phone/kept-papers";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "No internet", robots: { index: false } };

export default function Offline() {
  return <KeptPapers name={SITE.name} />;
}
