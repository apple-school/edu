import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fees",
  description: "Fee structure for Apple Montessori School and Apple International School.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
