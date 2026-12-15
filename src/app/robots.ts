import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://insult.jstarstudios.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/exhibit/", "/upload", "/api/share/", "/opengraph-image"],
        disallow: [
          "/api/auth/",
          "/api/social/",
          "/api/dossier/",
          "/api/exhibit/",
          "/login",
          "/signup",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
