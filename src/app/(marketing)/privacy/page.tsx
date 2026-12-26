import { LegalPage } from "@/components/legal-page";
import { privacyText } from "@/lib/legal/privacy";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/privacy", "Privacy notice", "What SetAndMark collects, why, who it is shared with and how long it is kept. SetAndMark never asks for pupils' names and does not train AI on your papers.");

export default function Privacy() {
  return <LegalPage title="Privacy notice" lede="What we collect, why, who sees it and what you can do about it." source={privacyText()} />;
}
