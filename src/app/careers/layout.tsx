import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Careers",
  description: "Current vacancies and job applications at Apple International School.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
