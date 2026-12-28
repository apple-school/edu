import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const base = "https://apple-school.github.io/edu";
const routes = [
  "",
  "/about/",
  "/wings/montessori/",
  "/wings/international/",
  "/admissions/",
  "/notices/",
  "/calendar/",
  "/gallery/",
  "/staff/",
  "/facilities/",
  "/testimonials/",
  "/downloads/",
  "/fees/",
  "/careers/",
  "/contact/",
  "/campus-life/",
  "/hostel/",
  "/track-admission/",
  "/parent-corner/",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${base}${route}`,
    changeFrequency: route === "" || route === "/notices/" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/admissions/" ? 0.9 : route === "/hostel/" || route === "/track-admission/" || route === "/parent-corner/" ? 0.8 : 0.7,
  }));
}
