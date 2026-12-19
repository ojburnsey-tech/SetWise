import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = appUrl();
  const pages: [string, number][] = [
    ["", 1],
    ["/ccea-business", 0.9],
    ["/pricing", 0.8],
    ["/help", 0.7],
    ["/privacy", 0.3],
    ["/terms", 0.3],
  ];
  return pages.map(([p, priority]) => ({ url: `${base}${p}`, changeFrequency: "monthly", priority }));
}
