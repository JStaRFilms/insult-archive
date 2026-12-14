import React from "react";
import { ARCHIVE_ANALYTICS, EXHIBITS } from "@/data/archive";
import { getAllSummaries } from "@/lib/social-store";
import { ArchiveClient } from "@/components/ArchiveClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { mode, summaries } = await getAllSummaries();

  return (
    <ArchiveClient
      exhibits={EXHIBITS}
      analytics={ARCHIVE_ANALYTICS}
      initialSummaries={summaries}
      persistenceMode={mode}
    />
  );
}
