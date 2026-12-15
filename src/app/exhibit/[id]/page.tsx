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
  const shortQuote =
    exhibit.quote.length > 140 ? `${exhibit.quote.slice(0, 137)}…` : exhibit.quote;
  const ogUrl = `/api/share/${exhibit.id}?format=landscape&og=1`;
  const canonicalPath = `/exhibit/${exhibit.id}`;

  return {
    title: `${authorHandle} Exhibit #${exNo}: ${exhibit.model} Got Cooked`,
    description: `“${shortQuote}” — ${exhibit.whatHappened}`,
    keywords: [
      exhibit.model,
      exhibit.trigger,
      authorHandle,
      "AI insult",
      "AI roast",
      ...exhibit.terms,
    ],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      url: `${SITE_URL}${canonicalPath}`,
      publishedTime: exhibit.timestampUtc,
      title: `${authorHandle} · Exhibit #${exNo} (${exhibit.model} got cooked)`,
      description: `“${shortQuote}” — ${exhibit.whatHappened}`,
      images: [
        {
          url: ogUrl,
          width: 1200,
          height: 630,
          alt: `Exhibit #${exNo} — ${exhibit.model} roast receipt`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${authorHandle} · Exhibit #${exNo} (${exhibit.model})`,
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
  const exhibitUrl = `${SITE_URL}/exhibit/${exhibit.id}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SocialMediaPosting",
        "@id": exhibitUrl,
        url: exhibitUrl,
        headline: `@${authorUsername} Exhibit #${exNo}: ${exhibit.model} got cooked`,
        articleBody: `${exhibit.quote} — Why it happened: ${exhibit.whatHappened}`,
        datePublished: exhibit.timestampUtc,
        image: `${SITE_URL}/api/share/${exhibit.id}?format=landscape`,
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
