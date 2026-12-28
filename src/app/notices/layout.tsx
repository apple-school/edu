import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "School Notices",
  description: "Latest notices and announcements from Apple International School.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
