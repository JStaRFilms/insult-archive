import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getAdjacentExhibitsForUser, getExhibitByIdAny } from "@/lib/dossier-store";
import { ExhibitDetailClient } from "@/components/ExhibitDetailClient";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://insult.jstarstudios.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const exhibit = await getExhibitByIdAny(id);
  if (!exhibit) {
    return {
      title: "Exhibit Not Found",
      robots: { index: false, follow: false },
    };
  }
  const exNo = String(exhibit.number).padStart(3, "0");
  const authorHandle = `@${exhibit.username || "john"}`;
  const isPolite = exhibit.polarity === "polite";
  const shortQuote =
    exhibit.quote.length > 140 ? `${exhibit.quote.slice(0, 137)}…` : exhibit.quote;
  const ogUrl = `/api/share/${exhibit.id}?format=landscape&og=1`;
  const canonicalPath = `/exhibit/${exhibit.id}`;
  const headline = isPolite
    ? `${authorHandle} Exhibit #${exNo}: Caught Begging ${exhibit.model}`
    : `${authorHandle} Exhibit #${exNo}: ${exhibit.model} Got Cooked`;
  const ogTitle = isPolite
    ? `${authorHandle} · Blue Side #${exNo} (Begging ${exhibit.model})`
    : `${authorHandle} · Exhibit #${exNo} (${exhibit.model} got cooked)`;

  return {
    title: headline,
    description: `“${shortQuote}” — ${exhibit.whatHappened}`,
    keywords: [
      exhibit.model,
      exhibit.trigger,
      authorHandle,
      ...(isPolite
        ? ["Blue Side AI", "polite to AI", "AI begging", "AI glazing"]
        : ["AI insult", "AI roast", "Red Side AI"]),
      ...exhibit.terms,
    ],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      url: `${SITE_URL}${canonicalPath}`,
      publishedTime: exhibit.timestampUtc,
      title: ogTitle,
      description: `“${shortQuote}” — ${exhibit.whatHappened}`,
      images: [
        {
          url: ogUrl,
          width: 1200,
          height: 630,
          alt: isPolite
            ? `Blue Side Exhibit #${exNo} — ${exhibit.model} polite receipt`
            : `Exhibit #${exNo} — ${exhibit.model} roast receipt`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: `“${shortQuote}”`,
      images: [ogUrl],
    },
  };
}

export default async function ExhibitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const currentUser = await getCurrentUser();
  const exhibit = await getExhibitByIdAny(id, { viewerUserId: currentUser?.id ?? null });
  if (!exhibit) notFound();

  const authorUsername = exhibit.username || "john";
  const { prev, next } = await getAdjacentExhibitsForUser(authorUsername, exhibit.id);

  const exNo = String(exhibit.number).padStart(3, "0");
  const isPolite = exhibit.polarity === "polite";
  const exhibitUrl = `${SITE_URL}/exhibit/${exhibit.id}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SocialMediaPosting",
        "@id": exhibitUrl,
        url: exhibitUrl,
        headline: isPolite
          ? `@${authorUsername} Blue Side #${exNo}: caught begging ${exhibit.model}`
          : `@${authorUsername} Exhibit #${exNo}: ${exhibit.model} got cooked`,
        articleBody: `${exhibit.quote} — Why it happened: ${exhibit.whatHappened}`,
        datePublished: exhibit.timestampUtc,
        image: `${SITE_URL}/api/share/${exhibit.id}?format=landscape&og=1`,
        about: {
          "@type": "SoftwareApplication",
          name: exhibit.model,
          applicationCategory: "AI Model",
        },
        keywords: exhibit.terms.join(", "),
        author: {
          "@type": "Person",
          name: `@${authorUsername}`,
          url: `${SITE_URL}/${authorUsername}`,
        },
        publisher: {
          "@type": "Organization",
          name: "JStar Studios",
          url: "https://jstarstudios.com",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "The AI Insult Dossier",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: `@${authorUsername}`,
            item: `${SITE_URL}/${authorUsername}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `Exhibit #${exNo} (${exhibit.model})`,
            item: exhibitUrl,
          },
        ],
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
      <ExhibitDetailClient
        exhibit={exhibit}
        domain="insult.jstarstudios.com"
        prevExhibit={prev}
        nextExhibit={next}
        currentUser={currentUser}
      />
    </>
  );
}
