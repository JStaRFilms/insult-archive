import React from "react";
import type { Metadata } from "next";
import { AuthFormClient } from "@/components/AuthFormClient";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your AI Insult Dossier account to upload your roast JSON or reply with your @username.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  return <AuthFormClient mode="login" nextPath={sp.next || "/upload"} />;
}
