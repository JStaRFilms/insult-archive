"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileJson,
  Lock,
  PenLine,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { TRIGGER_CATEGORIES, type AuthSessionUser, type Severity, type TriggerCategory } from "@/data/types";
import { AGENT_EXPORT_PROMPT, SAMPLE_DOSSIER_JSON } from "@/lib/agent-prompt";
import { DeviceIdentity, getOrCreateBrowserDeviceIdentity } from "@/lib/device-tag";
import type { RedactionSummary } from "@/lib/dossier-schema";
import { TopNav } from "./TopNav";
import { SiteFooter } from "./SiteFooter";
import { UserAvatar } from "./UserAvatar";
import { AvatarUploader } from "./AvatarUploader";

interface PreviewExhibit {
  number: number;
  quote: string;
  whatHappened: string;
  model: string;
  source: string;
  dateLabel: string;
  severity: string;
  terms: string[];
}

interface PreviewResponse {
  ok: true;
  bio: string;
  timezoneLabel: string;
  totals: {
    totalHumanMessages: number;
    totalAngryEvents: number;
    directInsultCount: number;
    nuclearCount: number;
  };
  dateRange: { first: string; last: string };
  topModels: Array<{ model: string; angryCount: number }>;
  exhibits: PreviewExhibit[];
  redactions: RedactionSummary;
  warnings: string[];
}

export function UploadStudioClient({
  currentUser: initialUser,
  domain = "insult.jstarstudios.com",
}: {
  currentUser: AuthSessionUser | null;
  domain?: string;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [device, setDevice] = useState<DeviceIdentity | null>(null);
  const [user, setUser] = useState<AuthSessionUser | null>(initialUser);

  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [rawJson, setRawJson] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [excluded, setExcluded] = useState<Set<number>>(new Set());

  // Quick inline auth if guest is ready to publish
  const [authMode, setAuthMode] = useState<"signup" | "login">("signup");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);

  // Mode switcher: Agent JSON Import vs Manual Single Post
  const [uploadMode, setUploadMode] = useState<"json" | "manual">("json");

  // Manual exhibit form state (3 mandatory + clean optional fields)
  const [mQuote, setMQuote] = useState("");
  const [mModel, setMModel] = useState("");
  const [mWhatHappened, setMWhatHappened] = useState("");
  const [mSeverity, setMSeverity] = useState<Severity>("roast");
  const [mTrigger, setMTrigger] = useState<TriggerCategory>("Shortcuts & Broken Promises");
  const [mSource, setMSource] = useState("");
  const [mComputer, setMComputer] = useState("");
  const [mProjectArea, setMProjectArea] = useState("");
  const [mTermsText, setMTermsText] = useState("");
  const [mInputStyle, setMInputStyle] = useState<"typed" | "voice">("typed");
  const [mSubmitting, setMSubmitting] = useState(false);
  const [mError, setMError] = useState<string | null>(null);

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setMError(null);
    setMSubmitting(true);
    try {
      const terms = mTermsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 6);
      const res = await fetch("/api/exhibit/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quote: mQuote,
          model: mModel,
          whatHappened: mWhatHappened,
          severity: mSeverity,
          trigger: mTrigger,
          source: mSource || undefined,
          computer: mComputer || undefined,
          projectArea: mProjectArea || undefined,
          terms,
          inputStyle: mInputStyle,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMError(data.error || "Could not post exhibit.");
        return;
      }
      router.push(data.exhibitUrl || `/${user.username}`);
      router.refresh();
    } catch {
      setMError("Network error while posting.");
    } finally {
      setMSubmitting(false);
    }
  }

  useEffect(() => {
    setDevice(getOrCreateBrowserDeviceIdentity());
  }, []);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(AGENT_EXPORT_PROMPT);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2500);
    } catch {
      // fallback ignored
    }
  }

  function downloadSample() {
    const blob = new Blob([SAMPLE_DOSSIER_JSON], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample-insult-dossier.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function loadSample() {
    setRawJson(SAMPLE_DOSSIER_JSON);
    setScanError(null);
    setPreview(null);
    void runSecurityScan(SAMPLE_DOSSIER_JSON);
  }

  async function handleFile(file: File) {
    if (file.size > 1024 * 1024) {
      setScanError("File is larger than 1 MB. Keep curated exhibits to 100 quotes per upload.");
      return;
    }
    const text = await file.text();
    setRawJson(text);
    setScanError(null);
    setPreview(null);
    void runSecurityScan(text);
  }

  async function runSecurityScan(inputText?: string) {
    const text = (inputText ?? rawJson).trim();
    if (!text) {
      setScanError("Paste or drop a JSON file first.");
      return;
    }
    setScanning(true);
    setScanError(null);
    setPublishError(null);
    try {
      const res = await fetch("/api/dossier/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawJson: text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPreview(null);
        setScanError(data.error || "Validation failed.");
        return;
      }
      setPreview(data as PreviewResponse);
      setExcluded(new Set());
    } catch {
      setScanError("Could not reach validator endpoint.");
    } finally {
      setScanning(false);
    }
  }

  async function handleInlineAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch(
        authMode === "signup" ? "/api/auth/signup" : "/api/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Authentication failed.");
        return;
      }
      setUser(data.user as AuthSessionUser);
      setPassword("");
      router.refresh();
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handlePublish() {
    if (!preview || !user) return;
    setPublishing(true);
    setPublishError(null);
    try {
      const res = await fetch("/api/dossier/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawJson,
          excludedNumbers: Array.from(excluded),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPublishError(data.error || "Could not publish dossier.");
        return;
      }
      router.push(data.profileUrl || `/${user.username}`);
      router.refresh();
    } catch {
      setPublishError("Network error while publishing.");
    } finally {
      setPublishing(false);
    }
  }

  function toggleExhibit(num: number) {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(num)) next.delete(num);
      else next.add(num);
      return next;
    });
  }

  const keptCount = preview ? preview.exhibits.length - excluded.size : 0;

  return (
    <div className="mx-auto max-w-[1160px] px-4 pb-20 sm:px-8 sm:pt-4">
      <TopNav domain={domain} device={device} currentUser={user} />

      {/* Page Header */}
      <section
        className="flex flex-col gap-3 py-6 sm:py-8"
        style={{ borderBottom: "1px solid var(--color-border)" }}
      >
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.1em]">
          <span
            className="rounded-[2px] px-2 py-0.5"
            style={{
              backgroundColor: "var(--color-accent)",
              color: "var(--color-on-accent)",
            }}
          >
            AGENT EXPORT STUDIO
          </span>
          <span style={{ color: "var(--color-ink-muted)" }}>
            SCHEMA: INSULT-DOSSIER/V1 · STRICT SECURITY SANDBOX
          </span>
        </div>

        <h1 className="font-display text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-5xl">
          Drop Your Own AI Roast Dossier.
        </h1>

        <p
          className="max-w-2xl text-sm leading-relaxed sm:text-base"
          style={{ color: "var(--color-ink-muted)" }}
        >
          Paste one prompt into Claude Code, Cursor, Codex, Antigravity, or ChatGPT. Your agent
          scans your sessions and exports a strict JSON file. Our security layer validates every
          field and strips leaked API keys, emails, and local paths before publishing to{" "}
          <strong style={{ color: "var(--color-ink)" }}>
            {domain}/{user ? user.username : "yourname"}
          </strong>
          .
        </p>

        {user && (
          <div
            className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-[2px] p-3.5"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
            }}
          >
            <div className="flex items-center gap-3">
              <UserAvatar
                username={user.username}
                displayName={user.displayName}
                avatarUrl={user.avatarUrl}
                accentHex={user.accentHex}
                size="md"
              />
              <div>
                <div className="font-mono text-xs font-bold">
                  @{user.username}{" "}
                  <span className="font-normal" style={{ color: "var(--color-ink-muted)" }}>
                    · {user.displayName}
                  </span>
                </div>
                <div className="font-mono text-[10px]" style={{ color: "var(--color-ink-muted)" }}>
                  Uploaded profile photos automatically get the signature red-and-bone duotone treatment.
                </div>
              </div>
            </div>
            <AvatarUploader
              hasAvatar={Boolean(user.avatarUrl)}
              onUploaded={(avatarUrl) =>
                setUser((prev) => (prev ? { ...prev, avatarUrl } : prev))
              }
            />
          </div>
        )}
      </section>

      {/* Mode Switcher: Bulk Agent JSON vs Manual Post */}
      <div
        className="mt-5 grid max-w-lg grid-cols-2 gap-1 rounded-[3px] p-1"
        style={{
          backgroundColor: "var(--color-surface)",
          border: "1px solid var(--color-border)",
        }}
      >
        <button
          type="button"
          onClick={() => setUploadMode("json")}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.06em]"
          style={{
            backgroundColor: uploadMode === "json" ? "var(--color-accent)" : "transparent",
            color: uploadMode === "json" ? "var(--color-on-accent)" : "var(--color-ink-muted)",
          }}
        >
          <FileJson className="h-3.5 w-3.5" />
          <span>Agent JSON (Up to 100)</span>
        </button>
        <button
          type="button"
          onClick={() => setUploadMode("manual")}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.06em]"
          style={{
            backgroundColor: uploadMode === "manual" ? "var(--color-accent)" : "transparent",
            color: uploadMode === "manual" ? "var(--color-on-accent)" : "var(--color-ink-muted)",
          }}
        >
          <PenLine className="h-3.5 w-3.5" />
          <span>Manual Post (Quick Add)</span>
        </button>
      </div>

      {uploadMode === "manual" ? (
        <section
          className="mt-6 flex flex-col gap-5 rounded-[2px] p-5 sm:p-6"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1.5px solid var(--color-accent)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold">Post a Single AI Roast Manually</h2>
              <p className="mt-0.5 font-mono text-[11px]" style={{ color: "var(--color-ink-muted)" }}>
                Fields marked <strong style={{ color: "var(--color-accent)" }}>*</strong> are required. Everything else is optional. Secrets &amp; HTML are auto-scrubbed.
              </p>
            </div>
            <span
              className="rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink-muted)",
              }}
            >
              Appends to /{user ? user.username : "yourname"}
            </span>
          </div>

          <form onSubmit={handleManualSubmit} className="flex flex-col gap-4">
            {/* MANDATORY FIELDS */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <label className="flex flex-col gap-1.5 lg:col-span-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em]">
                  What you said to the AI <span style={{ color: "var(--color-accent)" }}>* Required</span>
                </span>
                <textarea
                  required
                  minLength={3}
                  maxLength={800}
                  rows={3}
                  value={mQuote}
                  onChange={(e) => setMQuote(e.target.value)}
                  placeholder='e.g. "Bro I asked you to center ONE button and you rewrote my entire database schema."'
                  className="w-full rounded-[2px] p-3 font-mono text-xs outline-none focus:border-[var(--color-accent)]"
                  style={{
                    backgroundColor: "var(--color-ground)",
                    border: "1px solid var(--color-border-strong)",
                    color: "var(--color-ink)",
                  }}
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <label className="flex flex-col gap-1.5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em]">
                    Accused AI Model <span style={{ color: "var(--color-accent)" }}>* Required</span>
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={mModel}
                    onChange={(e) => setMModel(e.target.value)}
                    placeholder="e.g. Claude Sonnet 4, GPT-5, Gemini 2.5 Pro"
                    className="rounded-[2px] px-3 py-2.5 font-mono text-xs outline-none focus:border-[var(--color-accent)]"
                    style={{
                      backgroundColor: "var(--color-ground)",
                      border: "1px solid var(--color-border-strong)",
                      color: "var(--color-ink)",
                    }}
                  />
                </label>
                <div className="flex flex-wrap gap-1">
                  {["Claude Sonnet 4", "GPT-5", "Gemini 2.5 Pro", "Codex", "Cursor Agent"].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setMModel(preset)}
                      className="cursor-pointer rounded-[2px] px-2 py-0.5 font-mono text-[10px]"
                      style={{
                        backgroundColor: "var(--color-surface-muted)",
                        border: "1px solid var(--color-border)",
                        color: "var(--color-ink-muted)",
                      }}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em]">
                  What happened (Why you snapped) <span style={{ color: "var(--color-accent)" }}>* Required</span>
                </span>
                <textarea
                  required
                  minLength={3}
                  maxLength={320}
                  rows={2}
                  value={mWhatHappened}
                  onChange={(e) => setMWhatHappened(e.target.value)}
                  placeholder="1–2 sentences so non-technical readers get the joke."
                  className="w-full rounded-[2px] p-2.5 font-mono text-xs outline-none focus:border-[var(--color-accent)]"
                  style={{
                    backgroundColor: "var(--color-ground)",
                    border: "1px solid var(--color-border-strong)",
                    color: "var(--color-ink)",
                  }}
                />
              </label>
            </div>

            {/* OPTIONAL FIELDS */}
            <div
              className="flex flex-col gap-3 rounded-[2px] p-4"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border)",
              }}
            >
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em]" style={{ color: "var(--color-ink-muted)" }}>
                OPTIONAL DETAILS (LEAVE BLANK FOR SMART DEFAULTS)
              </span>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                    Severity (Optional)
                  </span>
                  <select
                    value={mSeverity}
                    onChange={(e) => setMSeverity(e.target.value as Severity)}
                    className="h-9 rounded-[2px] px-2.5 font-mono text-xs outline-none"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-ink)",
                    }}
                  >
                    <option value="roast">Roast (Default)</option>
                    <option value="direct_insult">Direct Insult</option>
                    <option value="nuclear">Nuclear Meltdown</option>
                    <option value="scolding">Scolding</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                    Trigger Category (Optional)
                  </span>
                  <select
                    value={mTrigger}
                    onChange={(e) => setMTrigger(e.target.value as TriggerCategory)}
                    className="h-9 rounded-[2px] px-2.5 font-mono text-xs outline-none"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-ink)",
                    }}
                  >
                    {TRIGGER_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                    Input Style (Optional)
                  </span>
                  <select
                    value={mInputStyle}
                    onChange={(e) => setMInputStyle(e.target.value as "typed" | "voice")}
                    className="h-9 rounded-[2px] px-2.5 font-mono text-xs outline-none"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-ink)",
                    }}
                  >
                    <option value="typed">Typed</option>
                    <option value="voice">Voice Dictated</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                    App / Tool (Optional)
                  </span>
                  <input
                    type="text"
                    maxLength={40}
                    value={mSource}
                    onChange={(e) => setMSource(e.target.value)}
                    placeholder="e.g. Cursor, Claude Code, ChatGPT"
                    className="h-9 rounded-[2px] px-2.5 font-mono text-xs outline-none"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-ink)",
                    }}
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                    Device / Computer (Optional)
                  </span>
                  <input
                    type="text"
                    maxLength={32}
                    value={mComputer}
                    onChange={(e) => setMComputer(e.target.value)}
                    placeholder="e.g. MacBook Pro, Windows PC"
                    className="h-9 rounded-[2px] px-2.5 font-mono text-xs outline-none"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-ink)",
                    }}
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                    Tags / Project (Optional)
                  </span>
                  <input
                    type="text"
                    maxLength={80}
                    value={mTermsText}
                    onChange={(e) => setMTermsText(e.target.value)}
                    placeholder="comma tags: slop, broken, css"
                    className="h-9 rounded-[2px] px-2.5 font-mono text-xs outline-none"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-ink)",
                    }}
                  />
                </label>

                <label className="flex flex-col gap-1 sm:col-span-2 lg:col-span-3">
                  <span className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                    Project Area (Optional)
                  </span>
                  <input
                    type="text"
                    maxLength={48}
                    value={mProjectArea}
                    onChange={(e) => setMProjectArea(e.target.value)}
                    placeholder="e.g. Landing Page, Auth Flow, Mobile App"
                    className="h-9 rounded-[2px] px-2.5 font-mono text-xs outline-none"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-ink)",
                    }}
                  />
                </label>
              </div>
            </div>

            {mError && (
              <p className="font-mono text-xs" style={{ color: "var(--color-accent)" }}>
                {mError}
              </p>
            )}

            {!user ? (
              <div
                className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] p-4"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-accent)",
                }}
              >
                <p className="font-mono text-xs">
                  Sign in or claim your <strong>@username</strong> to publish this roast.
                </p>
                <div className="flex gap-2">
                  <Link
                    href="/signup?next=/upload"
                    className="inline-flex h-9 items-center rounded-[2px] px-4 font-mono text-[11px] font-semibold uppercase no-underline"
                    style={{
                      backgroundColor: "var(--color-accent)",
                      color: "var(--color-on-accent)",
                    }}
                  >
                    Create Account
                  </Link>
                  <Link
                    href="/login?next=/upload"
                    className="inline-flex h-9 items-center rounded-[2px] px-4 font-mono text-[11px] font-semibold uppercase no-underline"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-ink)",
                    }}
                  >
                    Sign In
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={mSubmitting}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[2px] px-6 font-mono text-xs font-semibold uppercase tracking-[0.08em] disabled:opacity-50"
                  style={{
                    backgroundColor: "var(--color-accent)",
                    color: "var(--color-on-accent)",
                  }}
                >
                  <span>{mSubmitting ? "Publishing…" : `Post Exhibit to /${user.username}`}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </form>
        </section>
      ) : (
      <>
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* STEP 1: Copy Agent Prompt */}
        <section
          className="flex flex-col gap-4 rounded-[2px] p-5 lg:col-span-6"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1.5px solid var(--color-accent)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-[2px] font-mono text-xs font-bold"
                style={{
                  backgroundColor: "var(--color-accent)",
                  color: "var(--color-on-accent)",
                }}
              >
                1
              </span>
              <h2 className="font-display text-lg font-bold">
                Copy This Prompt for Your Agent
              </h2>
            </div>

            <button
              type="button"
              onClick={copyPrompt}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.06em]"
              style={{
                backgroundColor: "var(--color-accent)",
                color: "var(--color-on-accent)",
              }}
            >
              {copiedPrompt ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedPrompt ? "Copied!" : "Copy Prompt"}</span>
            </button>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: "var(--color-ink-muted)" }}>
            Paste this into <strong>Claude Code</strong>, <strong>Cursor</strong>,{" "}
            <strong>Codex</strong>, <strong>Antigravity</strong>, or any coding agent with local
            file access. It runs read-only and saves <code>my-insult-dossier.json</code>.
          </p>

          <pre
            className="no-scrollbar max-h-[340px] overflow-auto rounded-[2px] p-3.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap"
            style={{
              backgroundColor: "var(--color-ground)",
              border: "1px solid var(--color-border)",
              color: "var(--color-ink)",
            }}
          >
            {AGENT_EXPORT_PROMPT}
          </pre>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadSample}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.05em]"
              style={{
                backgroundColor: "var(--color-surface-muted)",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink)",
              }}
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: "var(--color-accent)" }} />
              Try Sample JSON
            </button>

            <button
              type="button"
              onClick={downloadSample}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[2px] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.05em]"
              style={{
                backgroundColor: "transparent",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink-muted)",
              }}
            >
              <Download className="h-3.5 w-3.5" />
              Download Sample .json
            </button>
          </div>
        </section>

        {/* STEP 2: Upload / Paste JSON + Security Badges */}
        <section
          className="flex flex-col gap-4 rounded-[2px] p-5 lg:col-span-6"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="flex h-6 w-6 items-center justify-center rounded-[2px] font-mono text-xs font-bold"
              style={{
                backgroundColor: "var(--color-ink)",
                color: "var(--color-surface)",
              }}
            >
              2
            </span>
            <h2 className="font-display text-lg font-bold">
              Drop or Paste Your Exported JSON
            </h2>
          </div>

          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const f = e.dataTransfer.files?.[0];
              if (f) void handleFile(f);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[2px] px-4 py-6 text-center transition-colors"
            style={{
              backgroundColor: dragActive
                ? "var(--color-accent-soft)"
                : "var(--color-ground)",
              border: `1.5px dashed ${
                dragActive ? "var(--color-accent)" : "var(--color-border-strong)"
              }`,
            }}
          >
            <Upload className="h-5 w-5" style={{ color: "var(--color-accent)" }} />
            <p className="font-mono text-xs font-semibold">
              Click to choose <code>my-insult-dossier.json</code> or drag it here
            </p>
            <p className="font-mono text-[10px]" style={{ color: "var(--color-ink-muted)" }}>
              Max 1 MB · Up to 100 exhibits per upload (200/day) · Plain JSON only
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFile(f);
              }}
            />
          </div>

          <textarea
            value={rawJson}
            onChange={(e) => {
              setRawJson(e.target.value);
              setPreview(null);
            }}
            rows={7}
            placeholder='Or paste your raw JSON here ({ "schemaVersion": "insult-dossier/v1", ... })'
            className="w-full rounded-[2px] p-3 font-mono text-[11px] outline-none focus:border-[var(--color-accent)]"
            style={{
              backgroundColor: "var(--color-ground)",
              border: "1px solid var(--color-border)",
              color: "var(--color-ink)",
            }}
          />

          {/* Security Guarantees Strip */}
          <div
            className="grid grid-cols-2 gap-2 rounded-[2px] p-3 font-mono text-[10px]"
            style={{
              backgroundColor: "var(--color-surface-muted)",
              border: "1px solid var(--color-border)",
              color: "var(--color-ink-muted)",
            }}
          >
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--color-accent)" }} />
              Strict Zod v1 Schema
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--color-accent)" }} />
              Auto-Redacts Keys &amp; PII
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--color-accent)" }} />
              Strips HTML &amp; Scripts
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--color-accent)" }} />
              Blocks Prototype Pollution
            </span>
          </div>

          {scanError && (
            <div
              className="flex items-start gap-2 rounded-[2px] p-3 font-mono text-xs"
              style={{
                backgroundColor: "var(--color-accent-soft)",
                border: "1px solid var(--color-accent)",
                color: "var(--color-accent)",
              }}
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{scanError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={scanning || !rawJson.trim()}
            onClick={() => void runSecurityScan()}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[2px] font-mono text-xs font-semibold uppercase tracking-[0.08em] disabled:opacity-50"
            style={{
              backgroundColor: "var(--color-accent)",
              color: "var(--color-on-accent)",
            }}
          >
            <FileJson className="h-4 w-4" />
            <span>{scanning ? "Running Security Scan…" : "Validate & Preview Dossier"}</span>
          </button>
        </section>
      </div>

      {/* STEP 3: Security Scan Report, Exhibit Reviewer & Publish */}
      {preview && (
        <section
          className="mt-6 flex flex-col gap-5 rounded-[2px] p-5 sm:p-6"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1.5px solid var(--color-accent)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-[2px] font-mono text-xs font-bold"
                style={{
                  backgroundColor: "var(--color-accent)",
                  color: "var(--color-on-accent)",
                }}
              >
                3
              </span>
              <h2 className="font-display text-xl font-bold">
                Security Check Passed — Review &amp; Publish
              </h2>
            </div>

            <span
              className="inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink)",
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              {keptCount} of {preview.exhibits.length} exhibits selected
            </span>
          </div>

          {/* Summary KPI strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div
              className="rounded-[2px] p-3"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border)",
              }}
            >
              <div className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                Total Outbursts
              </div>
              <div className="font-display text-2xl font-bold" style={{ color: "var(--color-accent)" }}>
                {preview.totals.totalAngryEvents}
              </div>
            </div>
            <div
              className="rounded-[2px] p-3"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border)",
              }}
            >
              <div className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                Direct Insults
              </div>
              <div className="font-display text-2xl font-bold">
                {preview.totals.directInsultCount}
              </div>
            </div>
            <div
              className="rounded-[2px] p-3"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border)",
              }}
            >
              <div className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                Curated Quotes
              </div>
              <div className="font-display text-2xl font-bold">{keptCount}</div>
            </div>
            <div
              className="rounded-[2px] p-3"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border)",
              }}
            >
              <div className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                Auto-Redacted Items
              </div>
              <div className="font-display text-2xl font-bold">
                {preview.redactions.total}
              </div>
            </div>
          </div>

          {preview.warnings.length > 0 && (
            <div
              className="flex flex-col gap-1 rounded-[2px] p-3 font-mono text-xs"
              style={{
                backgroundColor: "var(--color-surface-muted)",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink)",
              }}
            >
              {preview.warnings.map((w, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--color-accent)" }} />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {/* Review & uncheck any quotes before publishing */}
          <div className="flex flex-col gap-2">
            <p className="font-mono text-[11px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
              Uncheck any exhibit you want to exclude before publishing:
            </p>
            <div className="no-scrollbar grid max-h-[360px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {preview.exhibits.map((ex) => {
                const isExcluded = excluded.has(ex.number);
                return (
                  <label
                    key={ex.number}
                    className="flex cursor-pointer items-start gap-2.5 rounded-[2px] p-3 transition-opacity"
                    style={{
                      backgroundColor: "var(--color-ground)",
                      border: `1px solid ${
                        isExcluded ? "var(--color-border)" : "var(--color-border-strong)"
                      }`,
                      opacity: isExcluded ? 0.45 : 1,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={!isExcluded}
                      onChange={() => toggleExhibit(ex.number)}
                      className="mt-1 h-4 w-4 shrink-0 accent-[#C22B24]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase">
                        <strong style={{ color: "var(--color-accent)" }}>
                          #{String(ex.number).padStart(2, "0")}
                        </strong>
                        <span>{ex.model}</span>
                        <span style={{ color: "var(--color-ink-muted)" }}>· {ex.severity}</span>
                      </div>
                      <p className="mt-1 line-clamp-3 text-xs font-semibold leading-snug">
                        &ldquo;{ex.quote}&rdquo;
                      </p>
                      <p
                        className="mt-1 line-clamp-2 font-mono text-[10px]"
                        style={{ color: "var(--color-ink-muted)" }}
                      >
                        {ex.whatHappened}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Publish Action (or inline quick signup if guest) */}
          {!user ? (
            <div
              className="flex flex-col gap-4 rounded-[2px] p-4"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-accent)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold">
                    Claim your @username to publish this dossier
                  </h3>
                  <p className="font-mono text-[11px]" style={{ color: "var(--color-ink-muted)" }}>
                    Your JSON is scanned and ready — create a quick handle or sign in below.
                  </p>
                </div>
                <div className="flex gap-1 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setAuthMode("signup")}
                    className="cursor-pointer rounded-[2px] px-2.5 py-1 uppercase font-semibold"
                    style={{
                      backgroundColor:
                        authMode === "signup" ? "var(--color-accent)" : "var(--color-surface)",
                      color:
                        authMode === "signup" ? "var(--color-on-accent)" : "var(--color-ink)",
                      border: "1px solid var(--color-border)",
                    }}
                  >
                    New Handle
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode("login")}
                    className="cursor-pointer rounded-[2px] px-2.5 py-1 uppercase font-semibold"
                    style={{
                      backgroundColor:
                        authMode === "login" ? "var(--color-accent)" : "var(--color-surface)",
                      color:
                        authMode === "login" ? "var(--color-on-accent)" : "var(--color-ink)",
                      border: "1px solid var(--color-border)",
                    }}
                  >
                    Sign In
                  </button>
                </div>
              </div>

              <form onSubmit={handleInlineAuth} className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="username (e.g. alex)"
                  className="rounded-[2px] px-3 py-2 font-mono text-xs outline-none focus:border-[var(--color-accent)]"
                  style={{
                    backgroundColor: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-ink)",
                  }}
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="password (min 6 chars)"
                  className="rounded-[2px] px-3 py-2 font-mono text-xs outline-none focus:border-[var(--color-accent)]"
                  style={{
                    backgroundColor: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-ink)",
                  }}
                />
                <button
                  type="submit"
                  disabled={authLoading}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-mono text-xs font-semibold uppercase"
                  style={{
                    backgroundColor: "var(--color-ink)",
                    color: "var(--color-surface)",
                  }}
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>
                    {authLoading
                      ? "Saving…"
                      : authMode === "signup"
                      ? "Create Account"
                      : "Sign In"}
                  </span>
                </button>
              </form>
              {authError && (
                <p className="font-mono text-xs" style={{ color: "var(--color-accent)" }}>
                  {authError}
                </p>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="font-mono text-xs" style={{ color: "var(--color-ink-muted)" }}>
                Publishing publicly to{" "}
                <Link
                  href={`/${user.username}`}
                  className="font-bold"
                  style={{ color: "var(--color-accent)" }}
                >
                  {domain}/{user.username}
                </Link>{" "}
                and the Global Feed.
              </p>

              <button
                type="button"
                disabled={publishing || keptCount === 0}
                onClick={() => void handlePublish()}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[2px] px-6 font-mono text-xs font-semibold uppercase tracking-[0.08em] disabled:opacity-50"
                style={{
                  backgroundColor: "var(--color-accent)",
                  color: "var(--color-on-accent)",
                }}
              >
                <span>
                  {publishing
                    ? "Publishing Dossier…"
                    : `Publish ${keptCount} Exhibits to /${user.username}`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {publishError && (
            <p className="font-mono text-xs" style={{ color: "var(--color-accent)" }}>
              {publishError}
            </p>
          )}
        </section>
      )}
      </>
      )}

      <SiteFooter />
    </div>
  );
}
