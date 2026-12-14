import type { MetadataRoute } from "next";
import { ARCHIVE_ANALYTICS } from "@/data/archive";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || `https://${ARCHIVE_ANALYTICS.siteDomain}`;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/exhibit/", "/api/share/"],
        disallow: ["/api/social/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
