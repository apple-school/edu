import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Apple International School, Gairigaun, Tinkune, Kathmandu.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
