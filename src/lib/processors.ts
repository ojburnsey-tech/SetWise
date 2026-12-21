export type Processor = { name: string; purpose: string; data: string; location: string; optional?: boolean };

export const PROCESSORS: Processor[] = [
  { name: "Anthropic", purpose: "Writes papers and mark schemes", data: "Your paper choices and the paper text. No pupil data.", location: "United States" },
  { name: "Vercel", purpose: "Hosts the website and app", data: "Everything the app handles, while it is being processed", location: "United States and EU" },
  { name: "Database host", purpose: "Stores accounts, classes and papers", data: "Account, class and paper records", location: "[SOLICITOR: confirm provider and region]" },
  { name: "Stripe", purpose: "Takes payments and sends receipts", data: "Name, email, billing address and card details", location: "Ireland and United States" },
  { name: "Resend", purpose: "Sends sign-in links, invites and paper-ready emails", data: "Email address and the email content", location: "United States" },
  { name: "Google", purpose: "Google sign-in and Google Classroom, only if you connect them", data: "Name, email and the papers you choose to post", location: "United States and EU", optional: true },
  { name: "Microsoft", purpose: "Microsoft sign-in, only if you use it", data: "Name and email", location: "United States and EU", optional: true },
  { name: "Sentry", purpose: "Error reports, if switched on", data: "Technical details of errors", location: "[SOLICITOR: confirm EU or US region]", optional: true },
  { name: "Plausible", purpose: "Cookie-free visit counts, if switched on", data: "Pages viewed, with no cookies or personal identifiers", location: "EU", optional: true },
];
