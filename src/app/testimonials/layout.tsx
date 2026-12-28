import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stories",
  description: "Parent and student stories from the Apple School community.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
