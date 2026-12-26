import { LegalPage } from "@/components/legal-page";
import { networkOn } from "@/lib/network/flag";
import { safetyText } from "@/lib/legal/safety";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/safety", "Sharing safely", "How teacher profiles and sharing work in SetAndMark, what isn't allowed, and how to block, report or appeal.", networkOn() ? {} : { robots: { index: false } });

export default function Safety() {
  return <LegalPage title="Sharing safely" lede="The rules for sharing with other teachers, and what to do if something is wrong." source={safetyText()} />;
}
