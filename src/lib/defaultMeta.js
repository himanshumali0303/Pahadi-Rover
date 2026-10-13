// Extracted byte-for-byte from the original Next.js root layout
// (src/app/layout.tsx) so the head tags match the previous build exactly.
import { SITE, getSiteUrl } from "@/data/site";

const siteUrl = getSiteUrl();

export const DEFAULT_META = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: {
    default: "Pahadi Rovers | CafÃ© & Stay in the Mountains",
    template: "%s | Pahadi Rovers",
  },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SITE.name,
    title: "Pahadi Rovers | CafÃ© & Stay in the Mountains",
    description: SITE.description,

    images: [
      {
        url: "/views/view-01.jpg",
        width: 1200,
        height: 800,
        alt: "The mountain view from Pahadi Rovers",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pahadi Rovers | CafÃ© & Stay in the Mountains",
    description: SITE.description,
    images: ["/views/view-01.jpg"],
  },
};
