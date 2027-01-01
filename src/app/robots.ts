import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const privateAreas = ["/api/", "/dashboard", "/classes", "/papers", "/library", "/templates", "/school", "/department", "/settings", "/plans", "/admin", "/onboarding", "/teachers", "/connect", "/invite", "/whats-new", "/phone", "/offline"];
  return {
    rules: [{ userAgent: "*", allow: ["/", "/school-terms", "/school-data-agreement"], disallow: privateAreas }],
    sitemap: `${appUrl()}/sitemap.xml`,
  };
}
