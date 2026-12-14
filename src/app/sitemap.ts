import type { MetadataRoute } from "next";
import { getAllPublicUsernamesAndExhibitIds } from "@/lib/dossier-store";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://insult.jstarstudios.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { usernames, exhibits } = await getAllPublicUsernamesAndExhibitIds();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/upload`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const userEntries: MetadataRoute.Sitemap = usernames.map((u) => ({
    url: `${SITE_URL}/${u}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: u === "john" ? 0.95 : 0.85,
  }));

  const exhibitEntries: MetadataRoute.Sitemap = exhibits.map((exhibit) => ({
    url: `${SITE_URL}/exhibit/${exhibit.id}`,
    lastModified: new Date(exhibit.timestampUtc || now),
    changeFrequency: "weekly",
    priority: exhibit.severity === "nuclear" ? 0.9 : exhibit.featured ? 0.8 : 0.7,
  }));

  return [...staticEntries, ...userEntries, ...exhibitEntries];
}
