import { LegalPage } from "@/components/legal-page";
import { dataAgreementText } from "@/lib/legal/school";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/school-data-agreement", "School data agreement", "The data processing agreement for schools using SetAndMark: roles, security, other processors, breaches, audits and deletion.");

export default function DataAgreement() {
  return <LegalPage title="School data agreement" lede="The data processing agreement between a school and SetAndMark." source={dataAgreementText()} />;
}
