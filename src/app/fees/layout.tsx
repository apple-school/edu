import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fees",
  description: "Fee structure for Apple Seeds (Playgroup–Class One) and Apple Stars (Class Two–Ten) at Apple International School.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
