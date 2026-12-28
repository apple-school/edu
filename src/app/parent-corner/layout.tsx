import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Parent Corner",
  description:
    "Homework, class routine, exam schedule, notices, calendar, downloads and fees for parents of Apple International School and Apple Montessori School.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
