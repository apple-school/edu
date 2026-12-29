import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
  description: "History, mission, vision and leadership of Apple International School — Apple Seeds (Montessori, Playgroup–Class One) and Apple Stars (Class Two–Ten), Kathmandu.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
