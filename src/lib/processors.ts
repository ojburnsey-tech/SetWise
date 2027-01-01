import type { LegalIdentity } from "@/lib/legal/identity";

export type Processor = { name: string; purpose: string; data: string; location: string; safeguard: string };

export function processors(id: LegalIdentity): Processor[] {
  return [
    {
      name: "Anthropic",
      purpose: "Writes papers and mark schemes with its Claude models",
      data: "Your paper choices (subject, unit, topics, length and recognised preferences) and the paper text Setwise wrote. Not your name, email, school, class names, notes or edits",
      location: "United States and other countries where Anthropic works",
      safeguard: "Contract with Anthropic Ireland, which UK adequacy rules cover, and standard contract clauses with the UK Addendum for onward transfers",
    },
    {
      name: "Vercel",
      purpose: "Hosts the website and app",
      data: "Everything the app handles while it is being processed, and technical logs that include IP addresses",
      location: "United States and other countries where Vercel works",
      safeguard: "Standard contract clauses with the UK Addendum",
    },
    {
      name: id.databaseHost ?? "[database host]",
      purpose: "Stores the database and its backups",
      data: "Account, class, paper, department and billing records",
      location: id.databaseRegion ?? "[database region]",
      safeguard: "If data leaves the UK, UK adequacy rules or standard contract clauses with the UK Addendum",
    },
    {
      name: "Resend",
      purpose: "Sends sign-in links and codes, invitations, paper-ready emails and notices about your plan",
      data: "Email address and what the email says",
      location: "United States",
      safeguard: "UK Extension to the Data Privacy Framework, and standard contract clauses with the UK Addendum",
    },
    {
      name: "Stripe",
      purpose: "Takes payments, prevents fraud and sends receipts",
      data: "Name, email, billing address, card details and payment history",
      location: "Ireland, the United States and other countries where Stripe works",
      safeguard: "UK adequacy rules for Ireland, and the UK Extension to the Data Privacy Framework or standard contract clauses for other countries",
    },
    {
      name: "Sentry, if switched on",
      purpose: "Tells us when the app has an error",
      data: "Time, type and version of the error. We remove the message, page address and account details before sending",
      location: "Germany or the United States",
      safeguard: "UK adequacy rules for Germany, or standard contract clauses with the UK Addendum",
    },
    {
      name: "Plausible, if switched on",
      purpose: "Counts visits without cookies",
      data: "Page, referring site, country and type of device. IP addresses are used to count visits and aren't stored",
      location: "European Union",
      safeguard: "UK adequacy rules for the European Union",
    },
  ];
}

export function processorTable(id: LegalIdentity) {
  const rows = processors(id).map((p) => `| ${p.name} | ${p.purpose} | ${p.data} | ${p.location} | ${p.safeguard} |`);
  return ["| Company | What for | Data | Where | Transfer protection |", "| --- | --- | --- | --- | --- |", ...rows].join("\n");
}
