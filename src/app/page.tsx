import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { getGlobalFeedData } from "@/lib/dossier-store";
import { getAllSummaries } from "@/lib/social-store";
import { GlobalFeedClient } from "@/components/GlobalFeedClient";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://insult.jstarstudios.com";

export default async function HomePage() {
  const [feedData, socialData, currentUser] = await Promise.all([
    getGlobalFeedData(),
    getAllSummaries(),
    getCurrentUser(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "The AI Insult Dossier",
        description:
          "Public social feed of verified developer roasts (Red Side) and overly polite begging (Blue Side) directed at AI models. Claim your /username and drop your dossier.",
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
        name: `The AI Insult Dossier — ${feedData.platformTotals.exhibitsCount} Published AI Roasts & Polite Receipts`,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: feedData.exhibits.length,
          itemListElement: feedData.exhibits.slice(0, 15).map((ex, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE_URL}/exhibit/${ex.id}`,
            name: `@${ex.username || "john"} ${
              ex.polarity === "polite" ? "begging" : "vs"
            } ${ex.model}: “${ex.quote.slice(0, 90)}”`,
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
      <GlobalFeedClient
        exhibits={feedData.exhibits}
        dossiers={feedData.dossiers}
        modelLeaderboard={feedData.modelLeaderboard}
        platformTotals={feedData.platformTotals}
        initialSummaries={socialData.summaries}
        currentUser={currentUser}
      />
    </>
  );
}
