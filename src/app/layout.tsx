import type { Metadata } from "next";
import "./globals.css";
import "./workspace.css";
import "./public.css";
import { brand } from "@/lib/branding";
import LanguageProvider from "@/components/LanguageProvider";
import SiteTheme from "@/components/SiteTheme";

export const metadata: Metadata = {
  title: { default: "Apple International School | Kathmandu", template: "%s | Apple International School" },
  description: "Apple International School and Apple Montessori School, Gairigaun, Tinkune, Kathmandu. Learn, grow and discover.",
  metadataBase: new URL("https://apple-school.github.io/edu/"),
  openGraph: {
    title: "Apple International School",
    description: "A joyful place to learn, grow and discover.",
    type: "website",
    locale: "en_NP"
  }
};

const organization = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: brand.name,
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
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
    <SiteTheme/><LanguageProvider>{children}</LanguageProvider>
  </body></html>;
}
