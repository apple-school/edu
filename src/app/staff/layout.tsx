import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Our Staff",
  description: "Meet the faculty and staff of Apple International School.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
