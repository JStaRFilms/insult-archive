import React from "react";
import { ARCHIVE_ANALYTICS, EXHIBITS } from "@/data/archive";
import { getAllSummaries } from "@/lib/social-store";
import { ArchiveClient } from "@/components/ArchiveClient";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || `https://${ARCHIVE_ANALYTICS.siteDomain}`;

export default async function HomePage() {
  const { mode, summaries } = await getAllSummaries();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "The AI Insult Dossier",
        description:
          "Public archive of verified angry outbursts directed at AI models in 2026 with anonymous comments, verdict votes, and shareable PNG cards.",
        publisher: {
          "@type": "Organization",
          name: "JStar Studios",
          url: "https://jstarstudios.com",
        },
      },
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/#collection`,
        url: SITE_URL,
        name: "The AI Insult Dossier — 90 Published AI Roast Exhibits",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        dateModified: ARCHIVE_ANALYTICS.generatedAt,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: EXHIBITS.length,
          itemListElement: EXHIBITS.slice(0, 15).map((ex, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE_URL}/exhibit/${ex.id}`,
            name: `Exhibit #${String(ex.number).padStart(3, "0")} — ${ex.model}: “${ex.quote.slice(0, 90)}”`,
          })),
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ArchiveClient
        exhibits={EXHIBITS}
        analytics={ARCHIVE_ANALYTICS}
        initialSummaries={summaries}
        persistenceMode={mode}
      />
    </>
  );
}
