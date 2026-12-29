import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Parent Corner",
  description:
    "Homework, class routine, exam schedule, notices, calendar, downloads and fees for Apple Seeds and Apple Stars parents at Apple International School.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
