"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, UserCheck } from "lucide-react";
import { TopNav } from "./TopNav";

export function AuthFormClient({
  mode: initialMode,
  nextPath = "/upload",
  domain = "insult.jstarstudios.com",
}: {
  mode: "login" | "signup";
  nextPath?: string;
  domain?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalizedPreview = username
    .trim()
    .toLowerCase()
    .replace(/^@+/, "")
    .replace(/[^a-z0-9_-]/g, "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          password,
          displayName: mode === "signup" ? displayName || undefined : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      const safeNext =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : `/${data.user.username}`;
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto min-h-screen max-w-[1320px] px-4 pb-16 sm:px-8 sm:pt-4">
      <TopNav domain={domain} />

      <div className="mx-auto mt-10 max-w-md">
        <div
          className="flex flex-col gap-5 rounded-[2px] p-6 sm:p-8"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1.5px solid var(--color-accent)",
          }}
        >
          <div className="flex flex-col gap-2">
            <span
              className="font-mono text-[10px] font-bold uppercase tracking-[0.1em]"
              style={{ color: "var(--color-accent)" }}
            >
              {mode === "signup" ? "CLAIM YOUR PRESS PASS" : "MEMBER SIGN IN"}
            </span>
            <h1 className="font-display text-2xl font-bold tracking-[-0.02em]">
              {mode === "signup"
                ? "Create your @username"
                : "Sign in to your dossier"}
            </h1>
            <p className="text-xs leading-relaxed" style={{ color: "var(--color-ink-muted)" }}>
              {mode === "signup"
                ? "Pick a handle to get your own public page, upload your AI roast JSON, and comment with your @username."
                : "Sign in to publish or update your dossier and post comments under your @username."}
            </p>
          </div>

          <div
            className="grid grid-cols-2 gap-1 rounded-[3px] p-1"
            style={{
              backgroundColor: "var(--color-ground)",
              border: "1px solid var(--color-border)",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className="cursor-pointer rounded-[2px] py-1.5 font-mono text-[11px] font-semibold uppercase"
              style={{
                backgroundColor: mode === "signup" ? "var(--color-accent)" : "transparent",
                color: mode === "signup" ? "var(--color-on-accent)" : "var(--color-ink-muted)",
              }}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className="cursor-pointer rounded-[2px] py-1.5 font-mono text-[11px] font-semibold uppercase"
              style={{
                backgroundColor: mode === "login" ? "var(--color-accent)" : "transparent",
                color: mode === "login" ? "var(--color-on-accent)" : "var(--color-ink-muted)",
              }}
            >
              Sign In
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em]">
                Username
              </span>
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. alex, dev_mike"
                maxLength={24}
                className="rounded-[2px] px-3 py-2.5 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink)",
                }}
              />
              {mode === "signup" && (
                <span className="font-mono text-[10px]" style={{ color: "var(--color-ink-muted)" }}>
                  Your public dossier URL:{" "}
                  <strong style={{ color: "var(--color-accent)" }}>
                    {domain}/{normalizedPreview || "yourname"}
                  </strong>
                </span>
              )}
            </label>

            {mode === "signup" && (
              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em]">
                  Display Name (optional)
                </span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="How your name appears on your dossier"
                  maxLength={40}
                  className="rounded-[2px] px-3 py-2.5 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
                  style={{
                    backgroundColor: "var(--color-ground)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-ink)",
                  }}
                />
              </label>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em]">
                Password
              </span>
              <input
                type="password"
                required
                minLength={6}
                maxLength={128}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="rounded-[2px] px-3 py-2.5 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink)",
                }}
              />
            </label>

            {error && (
              <div
                className="rounded-[2px] px-3 py-2 font-mono text-xs"
                style={{
                  backgroundColor: "var(--color-accent-soft)",
                  border: "1px solid var(--color-accent)",
                  color: "var(--color-accent)",
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[2px] font-mono text-xs font-semibold uppercase tracking-[0.08em] disabled:opacity-60"
              style={{
                backgroundColor: "var(--color-accent)",
                color: "var(--color-on-accent)",
              }}
            >
              {mode === "signup" ? (
                <UserCheck className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>
                {loading
                  ? "Working…"
                  : mode === "signup"
                  ? "Claim Handle & Continue"
                  : "Sign In"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>

          <p className="text-center font-mono text-[10px]" style={{ color: "var(--color-ink-muted)" }}>
            Passwords are salted &amp; hashed with scrypt. No email spam required.{" "}
            <Link href="/" style={{ color: "var(--color-accent)" }}>
              Back to Global Feed
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
