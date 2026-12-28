import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/edu/admin/", "/edu/teacher/", "/edu/accountant/", "/edu/setup/", "/edu/reset-password/"],
    },
    sitemap: "https://apple-school.github.io/edu/sitemap.xml",
  };
}
