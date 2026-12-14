import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ARCHIVE_ANALYTICS, EXHIBITS, getExhibitById } from "@/data/archive";
import { ExhibitDetailClient } from "@/components/ExhibitDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const exhibit = getExhibitById(id);
  if (!exhibit) {
    return { title: "Exhibit Not Found · Insult Archive" };
  }
  const exNo = String(exhibit.number).padStart(3, "0");
  const shortQuote =
    exhibit.quote.length > 140 ? `${exhibit.quote.slice(0, 137)}…` : exhibit.quote;
  const ogUrl = `/api/share/${exhibit.id}?format=landscape`;

  return {
    title: `Exhibit № ${exNo} (${exhibit.model}) · ${ARCHIVE_ANALYTICS.siteDomain}`,
    description: `“${shortQuote}” — ${exhibit.whatHappened}`,
    openGraph: {
      title: `Exhibit № ${exNo} · ${exhibit.model} got cooked`,
      description: `“${shortQuote}”`,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: `Exhibit ${exNo}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `Exhibit № ${exNo} · ${exhibit.model} got cooked`,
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
  const idx = EXHIBITS.findIndex((e) => e.id === id);
  if (idx < 0) notFound();

  const exhibit = EXHIBITS[idx];
  const prevExhibit = idx > 0 ? EXHIBITS[idx - 1] : null;
  const nextExhibit = idx < EXHIBITS.length - 1 ? EXHIBITS[idx + 1] : null;

  return (
    <ExhibitDetailClient
      exhibit={exhibit}
      domain={ARCHIVE_ANALYTICS.siteDomain}
      prevExhibit={prevExhibit}
      nextExhibit={nextExhibit}
    />
  );
}
