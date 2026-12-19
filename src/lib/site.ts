export const SITE = {
  name: "Setwise",
  tagline: "Class tests that look like the real exam",
  description:
    "Setwise makes CCEA-style class tests, revision booklets and mark schemes for A-level Business teachers in about two minutes. Original questions in the exam's own style, ready to print or post to Google Classroom.",
  locale: "en_GB",
};

export function appUrl() {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return raw.replace(/\/$/, "");
}
