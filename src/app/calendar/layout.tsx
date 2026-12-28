import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BS School Calendar",
  description: "Bikram Sambat school calendar: holidays, examinations, events and parent meetings.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
