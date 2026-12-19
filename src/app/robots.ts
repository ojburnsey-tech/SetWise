import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const privateAreas = ["/api/", "/dashboard", "/classes", "/papers", "/library", "/templates", "/school", "/department", "/settings", "/plans", "/admin", "/onboarding", "/invite", "/whats-new"];
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: privateAreas }],
    sitemap: `${appUrl()}/sitemap.xml`,
    host: appUrl(),
  };
}
