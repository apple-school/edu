import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./workspace.css";
import "./public.css";
import "./features.css";
import "./design-system.css";
import { brand } from "@/lib/branding";
import LanguageProvider from "@/components/LanguageProvider";
import NavBehaviour from "@/components/NavBehaviour";
import SiteTheme from "@/components/SiteTheme";
import ScrollManager from "@/components/ScrollManager";
import Analytics from "@/components/Analytics";
import DraftPreviewBanner from "@/components/DraftPreviewBanner";

const siteUrl = "https://apple-school.github.io/edu/";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  /* Cover the notch area so env(safe-area-inset-*) padding works and
     landscape phones don't letterbox/shift. No maximumScale /
     userScalable:false — pinch zoom stays available for accessibility;
     stretch/zoom is prevented at the root in globals.css instead. */
  viewportFit: "cover",
  themeColor: "#C00000",
};

export const metadata: Metadata = {
  title: { default: "Apple International School | Kathmandu", template: "%s | Apple International School" },
  description: "Apple International School, Gairigaun, Tinkune, Kathmandu — Apple Seeds (Montessori, Playgroup–Class One) and Apple Stars (Class Two–Ten). Admissions, notices, BS calendar, fees and campus life.",
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "./" },
  keywords: ["Apple International School", "Apple Montessori School", "Apple Seeds", "Apple Stars", "school in Kathmandu", "school admissions Nepal", "Tinkune", "Gairigaun"],
  robots: { index: true, follow: true },
  icons: {
    icon: `${basePath}/images/apple-logo.webp`,
    apple: `${basePath}/images/apple-touch-icon.png`,
  },
  openGraph: {
    title: "Apple International School",
    description: "A joyful place to learn, grow and discover.",
    type: "website",
    locale: "en_NP",
    url: siteUrl,
    siteName: "Apple International School",
    images: [{ url: "images/welcome-banner.webp", width: 1920, height: 480, alt: "Welcome to Apple International School" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["images/welcome-banner.webp"],
    title: "Apple International School",
    description: "A joyful place to learn, grow and discover.",
  },
};

const organization = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: brand.name,
  slogan: brand.motto,
  url: siteUrl,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Gairigaun, Tinkune",
    addressLocality: "Kathmandu",
    addressCountry: "NP"
  },
  telephone: brand.phones,
  email: brand.email,
  logo: `${siteUrl}images/apple-logo.webp`,
  image: `${siteUrl}images/welcome-banner.webp`,
  openingHours: "Mo-Fr 09:20-15:20",
  hasMap: brand.mapsUrl,
  sameAs: [brand.socials.facebook, brand.socials.instagram, brand.socials.tiktok]
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <a className="skip-link" href="#main-content">Skip To Main Content</a>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
    <DraftPreviewBanner/><SiteTheme/><ScrollManager/><NavBehaviour/><Analytics/><LanguageProvider>{children}</LanguageProvider>
  </body></html>;
}
