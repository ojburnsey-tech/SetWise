import Link from "next/link";
import { Notice } from "@/components/ui/field";
import { pounds, PRO_PENCE } from "@/lib/legal/offer";

export function ProNote({ children }: { children: React.ReactNode }) {
  return (
    <Notice tone="info">
      {children} Pro is {pounds(PRO_PENCE)} a month. <Link href="/plans">See the plans</Link>
    </Notice>
  );
}
