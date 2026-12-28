import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Facilities",
  description: "Facilities and learning spaces at Apple International School.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
