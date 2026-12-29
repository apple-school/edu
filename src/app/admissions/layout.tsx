import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admissions",
  description: "Apply For Admission from Playgroup to Class Ten — Apple Seeds (PG–1) and Apple Stars (2–10) at Apple International School, Gairigaun, Tinkune, Kathmandu.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
