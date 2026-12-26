import { LegalPage } from "@/components/legal-page";
import { schoolTermsText } from "@/lib/legal/school";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/school-terms", "School terms", "The terms for schools buying the SetAndMark School plan: places, payment, ending the plan and liability.");

export default function SchoolTerms() {
  return <LegalPage title="School terms" lede="The contract for schools that buy the School plan." source={schoolTermsText()} />;
}
