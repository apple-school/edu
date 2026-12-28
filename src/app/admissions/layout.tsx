import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admissions",
  description: "Apply For Admission from PlayGroup to Apple 10 at Apple International School, Gairigaun, Tinkune, Kathmandu.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
