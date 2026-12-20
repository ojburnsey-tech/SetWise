import type { Metadata } from "next";

export const SITE = {
  name: "Setwise",
  tagline: "Class tests that look like the real exam",
  description:
    "Setwise makes CCEA-style class tests, revision booklets and mark schemes for A-level Business teachers in about two minutes. Original questions in the exam's own style, ready to print or post to Google Classroom.",
  shortDescription:
    "CCEA-style A-level Business class tests, revision booklets and mark schemes in about two minutes. Original questions, ready to print or post to Classroom.",
  locale: "en_GB",
  updated: "2026-12-19",
  updatedLabel: "19 December 2026",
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
