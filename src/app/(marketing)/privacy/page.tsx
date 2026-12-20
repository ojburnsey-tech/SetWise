import { Panel, PageTitle } from "@/components/ui/panel";
import { SITE, pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "/privacy",
  "Privacy notice",
  "What Setwise collects, why, who it is shared with and how long it is kept. Setwise never asks for pupils' names and does not train AI on your papers.",
);

export default function Privacy() {
  return (
    <main className="pt-14">
      <PageTitle title="Privacy notice" lede="Draft for review by a solicitor before launch." />
      <p className="-mt-3 mb-5 px-1 text-sm text-text-3">Last updated {SITE.updatedLabel}</p>
      <Panel className="flex max-w-3xl flex-col gap-4 text-text-2">
        <h2 className="m-0 text-[19px] font-[650] text-text">What we collect</h2>
        <p className="m-0">Your name and email address, the classes you set up (year group, level, pupil count and topics only), the papers you make, and records of payments. We never ask for pupils' names.</p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Why we use it</h2>
        <p className="m-0">To run your account, make your papers, take payment and keep the service secure. Our lawful bases are performing our contract with you and our legitimate interests. [Solicitor to confirm.]</p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Who we share it with</h2>
        <p className="m-0">Anthropic, to write papers; Stripe, to take payments; our email provider, to send sign-in links; and our hosting and database providers. Your papers are not used to train AI models. [List processors and where data is stored.]</p>
        <h2 className="m-0 text-[19px] font-[650] text-text">How long we keep it</h2>
        <p className="m-0">Papers and classes until you delete them. Receipts for six years, as UK tax law requires. Everything else is deleted 30 days after you close your account.</p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Your rights</h2>
        <p className="m-0">You can download or delete your data from Settings at any time, and ask us to correct it. You can complain to the Information Commissioner's Office. [Add controller name, address and contact.]</p>
      </Panel>
    </main>
  );
}
