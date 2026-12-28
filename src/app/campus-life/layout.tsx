import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Campus Life",
  description: "Sports, arts, culture and activities at Apple International School.",
  alternates: { canonical: "./" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
