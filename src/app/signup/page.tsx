import React from "react";
import type { Metadata } from "next";
import { AuthFormClient } from "@/components/AuthFormClient";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Claim your @username on The AI Insult Dossier and drop your agent-audited roast archive.",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  return <AuthFormClient mode="signup" nextPath={sp.next || "/upload"} />;
}
