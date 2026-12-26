import type { Metadata } from "next";

export const SITE = {
  name: "Setwise",
  tagline: "CCEA practice papers and mark schemes",
  description:
    "Setwise makes CCEA-style class tests, revision booklets and mark schemes for GCSE and A level teachers. Try free practice questions by subject, then create a paper on the topics you have taught.",
  shortDescription:
    "Try free CCEA-style questions for GCSE, AS and A2. Make original class tests, revision booklets and mark schemes for the topics you teach.",
  locale: "en_GB",
  updated: "2026-12-22",
  updatedLabel: "22 December 2026",
  cceaSpecUrl: "https://ccea.org.uk/post-16/gce/subjects/gce-business-studies-2016",
};

export function appUrl() {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return raw.replace(/\/$/, "");
}

export function supportEmail() {
  return process.env.NEXT_PUBLIC_SUPPORT_EMAIL || null;
}

export function schoolsEmail() {
  return process.env.NEXT_PUBLIC_SCHOOLS_EMAIL || supportEmail();
}

export const ORG_ID = () => `${appUrl()}/#organization`;
export const SITE_ID = () => `${appUrl()}/#website`;

export function pageMeta(path: string, title: string, description: string, extra: Partial<Metadata> = {}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE.name, locale: SITE.locale, url: path, title, description },
    twitter: { card: "summary_large_image", title, description },
    ...extra,
  };
}

export function organizationLd() {
  const email = supportEmail();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID(),
    name: SITE.name,
    url: `${appUrl()}/`,
    logo: `${appUrl()}/icon.svg`,
    description: SITE.description,
    areaServed: { "@type": "Place", name: "Northern Ireland" },
    ...(email ? { email, contactPoint: { "@type": "ContactPoint", contactType: "customer support", email, availableLanguage: "en-GB" } } : {}),
  };
}

export function authorLd() {
  return { "@type": "Organization", "@id": ORG_ID(), name: SITE.name, url: `${appUrl()}/about` };
}

export function breadcrumbLd(items: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${appUrl()}${path}` })),
  };
}
