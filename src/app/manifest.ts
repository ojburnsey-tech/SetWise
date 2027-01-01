import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app",
    name: SITE.name,
    short_name: SITE.name,
    description: SITE.shortDescription,
    lang: "en-GB",
    dir: "ltr",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#F7F7F8",
    theme_color: "#F7F7F8",
    categories: ["education", "productivity"],
    icons: [
      { src: "/app/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/app/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "New paper", url: "/papers/new", icons: [{ src: "/app/icon-192.png", sizes: "192x192", type: "image/png" }] },
      { name: "All papers", url: "/library", icons: [{ src: "/app/icon-192.png", sizes: "192x192", type: "image/png" }] },
      { name: "10-minute quiz", url: "/library/starter", icons: [{ src: "/app/icon-192.png", sizes: "192x192", type: "image/png" }] },
    ],
  };
}
