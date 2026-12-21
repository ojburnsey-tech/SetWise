import type { MetadataRoute } from "next";
import { getSubject, unitSlug } from "@/lib/curriculum";
import { AS1_GUIDES } from "@/lib/guides";
import { SITE, appUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = appUrl();
  const lastModified = new Date(`${SITE.updated}T00:00:00Z`);
  const units = getSubject("ccea-business")!.units.map((u): [string, number] => [`/ccea-business/${unitSlug(u.code)}`, 0.8]);
  const pages: [string, number][] = [
    ["/", 1],
    ["/ccea-business", 0.9],
    ...units,
    ["/ccea-business/command-words", 0.7],
    ["/ccea-business/levels-marking", 0.7],
    ...AS1_GUIDES.map((g): [string, number] => [`/ccea-business/as-1/${g.slug}`, 0.6]),
    ["/pricing", 0.8],
    ["/help", 0.7],
    ["/about", 0.6],
    ["/privacy", 0.3],
    ["/terms", 0.3],
  ];
  return pages.map(([p, priority]) => ({ url: p === "/" ? `${base}/` : `${base}${p}`, lastModified, changeFrequency: "monthly", priority }));
}
