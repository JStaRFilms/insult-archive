import React from "react";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { UploadStudioClient } from "@/components/UploadStudioClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Drop Your AI Roast Dossier",
  description:
    "Copy the read-only agent prompt, audit your AI coding sessions into insult-dossier/v1 JSON, run our automatic secret scrubber, and publish your own public AI roast feed.",
  alternates: { canonical: "/upload" },
};

export default async function UploadPage() {
  const user = await getCurrentUser();
  return <UploadStudioClient currentUser={user} />;
}
