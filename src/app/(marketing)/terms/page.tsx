import { LegalPage } from "@/components/legal-page";
import { termsText } from "@/lib/legal/terms";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/terms", "Terms of use", "The terms for using SetAndMark: checking papers before use, who owns the papers you make, plans, refunds and your legal rights.");

export default function Terms() {
  return <LegalPage title="Terms of use" lede="The contract between you and SetAndMark, in plain English." source={termsText()} />;
}
