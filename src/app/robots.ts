import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/teacher/", "/accountant/", "/setup/", "/reset-password/"],
    },
    sitemap: "https://apple-school.github.io/edu/sitemap.xml",
  };
}
