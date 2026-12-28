import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./workspace.css";
import "./public.css";
import { brand } from "@/lib/branding";
import LanguageProvider from "@/components/LanguageProvider";
import SiteTheme from "@/components/SiteTheme";

const siteUrl = "https://apple-school.github.io/edu/";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#C00000",
};

export const metadata: Metadata = {
  title: { default: "Apple International School | Kathmandu", template: "%s | Apple International School" },
  description: "Apple International School and Apple Montessori School, Gairigaun, Tinkune, Kathmandu. Admissions, notices, BS calendar, fees and campus life. Learn, grow and discover.",
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "./" },
  keywords: ["Apple International School", "Apple Montessori School", "school in Kathmandu", "school admissions Nepal", "Tinkune", "Gairigaun"],
  robots: { index: true, follow: true },
  openGraph: {
    title: "Apple International School",
    description: "A joyful place to learn, grow and discover.",
    type: "website",
    locale: "en_NP",
    url: siteUrl,
    siteName: "Apple International School",
  },
  twitter: {
    card: "summary",
    title: "Apple International School",
    description: "A joyful place to learn, grow and discover.",
  },
};

const organization = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: brand.name,
  url: siteUrl,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Gairigaun, Tinkune",
    addressLocality: "Kathmandu",
    addressCountry: "NP"
  },
  telephone: brand.phones,
  email: brand.email
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
    <SiteTheme/><LanguageProvider>{children}</LanguageProvider>
  </body></html>;
}
