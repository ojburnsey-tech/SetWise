import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { GlassRoot } from "@/components/glass/glass-root";
import { LAUNCH_SCREENS } from "@/lib/phone/launch-screens";
import { SITE, appUrl } from "@/lib/site";
import "./globals.css";

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION;
const bingVerification = process.env.BING_SITE_VERIFICATION;
const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
const plausibleHost = process.env.NEXT_PUBLIC_PLAUSIBLE_HOST || "https://plausible.io";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s · ${SITE.name}` },
  description: SITE.shortDescription,
  applicationName: SITE.name,
  openGraph: { type: "website", siteName: SITE.name, locale: SITE.locale },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "default", startupImage: LAUNCH_SCREENS },
  formatDetection: { telephone: false },
  verification: {
    ...(googleVerification ? { google: googleVerification } : {}),
    ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
  },
};

export const viewport: Viewport = {
  themeColor: "#F7F7F8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <GlassRoot>{children}</GlassRoot>
        {plausibleDomain ? <Script defer data-domain={plausibleDomain} src={`${plausibleHost}/js/script.js`} strategy="afterInteractive" /> : null}
      </body>
    </html>
  );
}
