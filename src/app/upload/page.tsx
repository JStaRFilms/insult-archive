import React from "react";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { UploadStudioClient } from "@/components/UploadStudioClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Drop a Roast or Polite Receipt",
  description:
    "Post an AI roast (Red Side) or overly polite begging moment (Blue Side) manually in seconds, or copy our read-only agent prompt to bulk-import up to 100 exhibits with automatic secret redaction.",
  alternates: { canonical: "/upload" },
  openGraph: {
    title: "Drop a Roast or Blue Side Receipt · The AI Insult Dossier",
    description:
      "Post one right now or bulk-import up to 100 Red Side roasts & Blue Side polite receipts with your AI agent.",
    url: "/upload",
  },
  twitter: {
    card: "summary_large_image",
    title: "Drop Your Own AI Roasts & Polite Receipts",
    description:
      "Post manually in seconds or copy our 3-way AI agent prompt to publish your own /username dossier.",
  },
};

export default async function UploadPage() {
  const user = await getCurrentUser();
  return <UploadStudioClient currentUser={user} />;
}
