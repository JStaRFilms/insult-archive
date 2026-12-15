import React from "react";
import type { Metadata } from "next";
import { AuthFormClient } from "@/components/AuthFormClient";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your AI Insult Dossier account to upload roasts, Blue Side receipts, or reply with your @username.",
  robots: { index: false, follow: true },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  return <AuthFormClient mode="login" nextPath={sp.next || "/upload"} />;
}
