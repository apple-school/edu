import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Track Your Admission",
  description:
    "Check the status of your Apple International School admission application with your Tracking ID and guardian phone or email.",
  alternates: { canonical: "./" },
  // Utility page for applicants with a Tracking ID — keep it out of search results.
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
