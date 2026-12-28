import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
  description: "History, mission, vision and leadership of Apple International School and Apple Montessori School, Kathmandu.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
