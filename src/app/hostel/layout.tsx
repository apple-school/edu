import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Apple Hostel",
  description:
    "Apple Hostel at Apple International School, Gairigaun, Tinkune, Kathmandu — live seat availability, facilities, daily routine, food and how to reserve a seat.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
