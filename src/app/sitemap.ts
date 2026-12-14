import type { MetadataRoute } from "next";
import { ARCHIVE_ANALYTICS, EXHIBITS } from "@/data/archive";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || `https://${ARCHIVE_ANALYTICS.siteDomain}`;

export default function sitemap(): MetadataRoute.Sitemap {
  const homeEntry: MetadataRoute.Sitemap[number] = {
    url: SITE_URL,
    lastModified: new Date(ARCHIVE_ANALYTICS.generatedAt),
    changeFrequency: "daily",
    priority: 1,
  };

  const exhibitEntries: MetadataRoute.Sitemap = EXHIBITS.map((exhibit) => ({
    url: `${SITE_URL}/exhibit/${exhibit.id}`,
    lastModified: new Date(exhibit.timestampUtc),
    changeFrequency: "weekly",
    priority: exhibit.severity === "nuclear" ? 0.9 : exhibit.featured ? 0.8 : 0.7,
  }));

  return [homeEntry, ...exhibitEntries];
}
