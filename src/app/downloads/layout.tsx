import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Downloads",
  description: "Prospectus, booklists and school documents to download.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
