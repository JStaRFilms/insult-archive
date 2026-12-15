"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileJson,
  Flame,
  HeartHandshake,
  Lock,
  PenLine,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  POLITE_TRIGGER_CATEGORIES,
  TRIGGER_CATEGORIES,
  type AuthSessionUser,
  type Polarity,
  type Severity,
  type TriggerCategory,
} from "@/data/types";
import {
  AGENT_EXPORT_PROMPT,
  COMBINED_AGENT_EXPORT_PROMPT,
  POLITE_AGENT_EXPORT_PROMPT,
  SAMPLE_DOSSIER_JSON,
} from "@/lib/agent-prompt";
import { DeviceIdentity, getOrCreateBrowserDeviceIdentity } from "@/lib/device-tag";
import type { RedactionSummary } from "@/lib/dossier-schema";
import { AvatarUploader } from "./AvatarUploader";
import { SiteFooter } from "./SiteFooter";
import { TopNav } from "./TopNav";
import { UserAvatar } from "./UserAvatar";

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

const MODEL_PRESETS = [
  "GPT-6.3 Astra",
  "GPT-6.2 Sol",
  "GPT-6.1 Sol",
  "Gemini 4 Neon",
  "Gemini 3.8 Flash",
  "Gemini 3.7 Flash",
  "Opus 5.5",
  "Opus 4.5",
  "Fable 5.2",
];

const SEVERITY_OPTIONS: Array<{ value: Severity; label: string }> = [
  { value: "roast", label: "Roast" },
  { value: "direct_insult", label: "Direct Insult" },
  { value: "nuclear", label: "Nuclear" },
  { value: "scolding", label: "Scolding" },
];

const POLITE_SEVERITY_OPTIONS: Array<{ value: Severity; label: string }> = [
  { value: "roast", label: "Pure Glaze" },
  { value: "direct_insult", label: "Down Bad" },
  { value: "nuclear", label: "On My Knees" },
  { value: "scolding", label: "Too Polite" },
];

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

  // Mode switcher: clean single-line tabs
  const [uploadMode, setUploadMode] = useState<"manual" | "json">("manual");

  // Manual post composer state (3 mandatory + collapsible optional drawer)
  const [mPolarity, setMPolarity] = useState<Polarity>("rage");
  const [mQuote, setMQuote] = useState("");
  const [mModel, setMModel] = useState("");
  const [mWhatHappened, setMWhatHappened] = useState("");
  const [mSeverity, setMSeverity] = useState<Severity>("roast");
  const [showOptional, setShowOptional] = useState(false);
  const [mTrigger, setMTrigger] = useState<TriggerCategory>("Shortcuts & Broken Promises");
  const [mSource, setMSource] = useState("");
  const [mComputer, setMComputer] = useState("");
  const [mProjectArea, setMProjectArea] = useState("");
  const [mTermsText, setMTermsText] = useState("");
  const [mInputStyle, setMInputStyle] = useState<"typed" | "voice">("typed");
  const [mSubmitting, setMSubmitting] = useState(false);
  const [mError, setMError] = useState<string | null>(null);

  // AI JSON Import state
  const [promptKind, setPromptKind] = useState<"rage" | "polite" | "both">("both");
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [showPromptText, setShowPromptText] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [rawJson, setRawJson] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [excluded, setExcluded] = useState<Set<number>>(new Set());
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);

  // Inline quick auth (works for both Manual & JSON without losing draft!)
  const [authMode, setAuthMode] = useState<"signup" | "login">("signup");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    setDevice(getOrCreateBrowserDeviceIdentity());
    const params = new URLSearchParams(window.location.search);
    if (params.get("side") === "blue" || params.get("polarity") === "polite") {
      setMPolarity("polite");
      setMTrigger("Desperate Begging & Pleading");
      setPromptKind("polite");
    }
  }, []);

  useEffect(() => {
    const isBlueTheme =
      (uploadMode === "manual" && mPolarity === "polite") ||
      (uploadMode === "json" && promptKind === "polite");
    if (isBlueTheme) {
      document.documentElement.setAttribute("data-polarity", "polite");
    } else {
      document.documentElement.removeAttribute("data-polarity");
    }
    return () => {
      document.documentElement.removeAttribute("data-polarity");
    };
  }, [uploadMode, mPolarity, promptKind]);

  const activePromptText =
    promptKind === "polite"
      ? POLITE_AGENT_EXPORT_PROMPT
      : promptKind === "both"
      ? COMBINED_AGENT_EXPORT_PROMPT
      : AGENT_EXPORT_PROMPT;

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(activePromptText);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2500);
    } catch {
      // ignore
    }
  }

  function loadSample() {
    setRawJson(SAMPLE_DOSSIER_JSON);
    setShowPasteBox(true);
    setScanError(null);
    setPreview(null);
    void runSecurityScan(SAMPLE_DOSSIER_JSON);
  }

  async function handleFile(file: File) {
    if (file.size > 1024 * 1024) {
      setScanError("File is over 1 MB. Keep it to 100 quotes per upload.");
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
      setScanError("Upload or paste a JSON file first.");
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
        setScanError(data.error || "Could not read that JSON file.");
        return;
      }
      setPreview(data as PreviewResponse);
      setExcluded(new Set());
    } catch {
      setScanError("Could not reach the server. Try again.");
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
        setAuthError(data.error || "Could not sign in.");
        return;
      }
      setUser(data.user as AuthSessionUser);
      setPassword("");
      router.refresh();
    } catch {
      setAuthError("Network error. Try again.");
    } finally {
      setAuthLoading(false);
    }
  }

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
          polarity: mPolarity,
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
        setMError(data.error || "Could not post roast.");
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

  async function handlePublishJson() {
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
    <div className="mx-auto max-w-[1320px] px-4 pb-20 sm:px-8 sm:pt-4">
      <TopNav domain={domain} device={device} currentUser={user} />

      <div className="mx-auto max-w-[760px]">
      {/* Compact, clean header */}
      <section className="pt-5 pb-4 sm:pt-7">
        <h1 className="font-display text-2xl font-bold tracking-[-0.025em] sm:text-4xl">
          {mPolarity === "polite" && uploadMode === "manual"
            ? "Drop a Beg / Glaze Receipt"
            : "Drop a Receipt"}
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--color-ink-muted)" }}>
          Post a Red (Rage) or Blue (Abnormally Polite / Begging) receipt, or bulk-import both sides from your AI history.
        </p>

        {/* Signed-in compact profile & red-tone photo bar */}
        {user && (
          <div
            className="mt-4 flex items-center justify-between gap-3 rounded-[4px] px-3.5 py-2.5"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
            }}
          >
            <Link
              href={`/${user.username}`}
              className="flex min-w-0 items-center gap-2.5 no-underline"
            >
              <UserAvatar
                username={user.username}
                displayName={user.displayName}
                avatarUrl={user.avatarUrl}
                accentHex={user.accentHex}
                size="sm"
              />
              <div className="min-w-0">
                <div
                  className="truncate text-sm font-semibold"
                  style={{ color: "var(--color-ink)" }}
                >
                  @{user.username}
                </div>
                <div
                  className="truncate text-[11px]"
                  style={{ color: "var(--color-ink-muted)" }}
                >
                  Photos auto-get the red duotone look
                </div>
              </div>
            </Link>
            <AvatarUploader
              hasAvatar={Boolean(user.avatarUrl)}
              compact
              onUploaded={(avatarUrl) =>
                setUser((prev) => (prev ? { ...prev, avatarUrl } : prev))
              }
            />
          </div>
        )}

        {/* Crisp single-line segmented switcher (never wraps on mobile!) */}
        <div
          className="mt-4 grid grid-cols-2 gap-1 rounded-[4px] p-1"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <button
            type="button"
            onClick={() => setUploadMode("manual")}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[3px] px-3 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: uploadMode === "manual" ? "var(--color-accent)" : "transparent",
              color: uploadMode === "manual" ? "var(--color-on-accent)" : "var(--color-ink-muted)",
            }}
          >
            <PenLine className="h-3.5 w-3.5 shrink-0" />
            <span>Post One</span>
          </button>

          <button
            type="button"
            onClick={() => setUploadMode("json")}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[3px] px-3 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: uploadMode === "json" ? "var(--color-accent)" : "transparent",
              color: uploadMode === "json" ? "var(--color-on-accent)" : "var(--color-ink-muted)",
            }}
          >
            <FileJson className="h-3.5 w-3.5 shrink-0" />
            <span>AI Bulk Import</span>
          </button>
        </div>
      </section>

      {/* ================================================================
          MODE 1: SOCIAL COMPOSER (MANUAL POST)
         ================================================================ */}
      {uploadMode === "manual" ? (
        <section
          className="rounded-[4px] p-4 sm:p-6"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <form onSubmit={handleManualSubmit} className="flex flex-col gap-5">
            {/* Side Picker: Red (Rage) vs Blue (Beg & Love) */}
            <div
              className="grid grid-cols-2 gap-1 rounded-[4px] p-1"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border)",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setMPolarity("rage");
                  setMTrigger("Shortcuts & Broken Promises");
                }}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[3px] font-mono text-[11px] font-bold uppercase tracking-[0.05em]"
                style={{
                  backgroundColor: mPolarity === "rage" ? "#C22B24" : "transparent",
                  color: mPolarity === "rage" ? "#FAF6F0" : "var(--color-ink-muted)",
                }}
              >
                <Flame className="h-3.5 w-3.5" />
                <span>Red · Rage / Roast</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMPolarity("polite");
                  setMTrigger("Desperate Begging & Pleading");
                }}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[3px] font-mono text-[11px] font-bold uppercase tracking-[0.05em]"
                style={{
                  backgroundColor: mPolarity === "polite" ? "#1B4FD8" : "transparent",
                  color: mPolarity === "polite" ? "#F7FAFF" : "var(--color-ink-muted)",
                }}
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>Blue · Beg &amp; Love</span>
              </button>
            </div>

            {/* 1. Quote (Mandatory) */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="roast-quote"
                  className="text-xs font-semibold"
                  style={{ color: "var(--color-ink)" }}
                >
                  What you said <span style={{ color: "var(--color-accent)" }}>*</span>
                </label>
                <span className="font-mono text-[10px]" style={{ color: "var(--color-ink-muted)" }}>
                  {mQuote.length}/800
                </span>
              </div>
              <textarea
                id="roast-quote"
                required
                minLength={3}
                maxLength={800}
                rows={4}
                value={mQuote}
                onChange={(e) => setMQuote(e.target.value)}
                placeholder={
                  mPolarity === "polite"
                    ? '“Please I beg you sir, oh my God thank you so much I literally love you right now.”'
                    : '“Bro, what the actual hell? This is so disgusting. I told you to generate them, I didn’t tell you to make them with SVGs. You’re making me run mad.”'
                }
                className="w-full resize-none rounded-[4px] p-3.5 text-[15px] leading-relaxed outline-none transition-colors focus:border-[var(--color-accent)]"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink)",
                }}
              />
            </div>

            {/* 2. Model (Mandatory) */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="roast-model"
                className="text-xs font-semibold"
                style={{ color: "var(--color-ink)" }}
              >
                Which AI model? <span style={{ color: "var(--color-accent)" }}>*</span>
              </label>
              <input
                id="roast-model"
                type="text"
                required
                maxLength={60}
                value={mModel}
                onChange={(e) => setMModel(e.target.value)}
                placeholder="GPT-6.3 Astra, Gemini 4 Neon, Opus 5.5…"
                className="h-11 rounded-[4px] px-3.5 text-sm outline-none transition-colors focus:border-[var(--color-accent)]"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink)",
                }}
              />
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {MODEL_PRESETS.map((preset) => {
                  const selected = mModel === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setMModel(preset)}
                      className="shrink-0 cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors"
                      style={{
                        backgroundColor: selected
                          ? "var(--color-accent-soft)"
                          : "var(--color-ground)",
                        border: `1px solid ${
                          selected ? "var(--color-accent)" : "var(--color-border)"
                        }`,
                        color: selected ? "var(--color-accent)" : "var(--color-ink-muted)",
                      }}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. What happened (Mandatory) */}
            <div className="flex flex-col gap-1.5">
                <label
                htmlFor="roast-context"
                className="text-xs font-semibold"
                style={{ color: "var(--color-ink)" }}
              >
                {mPolarity === "polite" ? "Why did you beg / glaze it?" : "Why did you snap?"}{" "}
                <span style={{ color: "var(--color-accent)" }}>*</span>
              </label>
              <input
                id="roast-context"
                type="text"
                required
                minLength={3}
                maxLength={320}
                value={mWhatHappened}
                onChange={(e) => setMWhatHappened(e.target.value)}
                placeholder={
                  mPolarity === "polite"
                    ? "e.g. Begged it politely to stop running out of RAM and thanked it like a monarch…"
                    : "e.g. Hand-coded flat SVG graphics instead of actually generating 3D flyers…"
                }
                className="h-11 rounded-[4px] px-3.5 text-sm outline-none transition-colors focus:border-[var(--color-accent)]"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink)",
                }}
              />
            </div>

            {/* Severity / Glaze level pill bar */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold" style={{ color: "var(--color-ink-muted)" }}>
                {mPolarity === "polite" ? "Politeness / Begging level" : "Heat level"}
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {(mPolarity === "polite" ? POLITE_SEVERITY_OPTIONS : SEVERITY_OPTIONS).map((opt) => {
                  const active = mSeverity === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setMSeverity(opt.value)}
                      className="h-9 cursor-pointer rounded-[4px] px-2 text-xs font-semibold transition-colors"
                      style={{
                        backgroundColor: active ? "var(--color-accent)" : "var(--color-ground)",
                        color: active ? "var(--color-on-accent)" : "var(--color-ink-muted)",
                        border: `1px solid ${
                          active ? "var(--color-accent)" : "var(--color-border)"
                        }`,
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Collapsible Optional Fields Drawer (closed by default!) */}
            <div
              className="rounded-[4px]"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border)",
              }}
            >
              <button
                type="button"
                onClick={() => setShowOptional((v) => !v)}
                className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-xs font-semibold"
                style={{ color: "var(--color-ink-muted)" }}
              >
                <span>Add optional details (tool, device, tags)</span>
                {showOptional ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {showOptional && (
                <div
                  className="grid grid-cols-1 gap-3 border-t p-3.5 sm:grid-cols-2"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium" style={{ color: "var(--color-ink-muted)" }}>
                      App / Tool
                    </span>
                    <input
                      type="text"
                      maxLength={40}
                      value={mSource}
                      onChange={(e) => setMSource(e.target.value)}
                      placeholder="Cursor, Claude Code, ChatGPT"
                      className="h-10 rounded-[4px] px-3 text-xs outline-none"
                      style={{
                        backgroundColor: "var(--color-surface)",
                        border: "1px solid var(--color-border)",
                        color: "var(--color-ink)",
                      }}
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium" style={{ color: "var(--color-ink-muted)" }}>
                      Device
                    </span>
                    <input
                      type="text"
                      maxLength={32}
                      value={mComputer}
                      onChange={(e) => setMComputer(e.target.value)}
                      placeholder="MacBook Pro, Windows PC"
                      className="h-10 rounded-[4px] px-3 text-xs outline-none"
                      style={{
                        backgroundColor: "var(--color-surface)",
                        border: "1px solid var(--color-border)",
                        color: "var(--color-ink)",
                      }}
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium" style={{ color: "var(--color-ink-muted)" }}>
                      Category
                    </span>
                    <select
                      value={mTrigger}
                      onChange={(e) => setMTrigger(e.target.value as TriggerCategory)}
                      className="h-10 rounded-[4px] px-3 text-xs outline-none"
                      style={{
                        backgroundColor: "var(--color-surface)",
                        border: "1px solid var(--color-border)",
                        color: "var(--color-ink)",
                      }}
                    >
                      {(mPolarity === "polite" ? POLITE_TRIGGER_CATEGORIES : TRIGGER_CATEGORIES).map(
                        (cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        )
                      )}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium" style={{ color: "var(--color-ink-muted)" }}>
                      Typed or Voice?
                    </span>
                    <select
                      value={mInputStyle}
                      onChange={(e) => setMInputStyle(e.target.value as "typed" | "voice")}
                      className="h-10 rounded-[4px] px-3 text-xs outline-none"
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
                    <span className="text-[11px] font-medium" style={{ color: "var(--color-ink-muted)" }}>
                      Project
                    </span>
                    <input
                      type="text"
                      maxLength={48}
                      value={mProjectArea}
                      onChange={(e) => setMProjectArea(e.target.value)}
                      placeholder="Landing Page, Auth, Mobile App"
                      className="h-10 rounded-[4px] px-3 text-xs outline-none"
                      style={{
                        backgroundColor: "var(--color-surface)",
                        border: "1px solid var(--color-border)",
                        color: "var(--color-ink)",
                      }}
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium" style={{ color: "var(--color-ink-muted)" }}>
                      Tags (comma separated)
                    </span>
                    <input
                      type="text"
                      maxLength={80}
                      value={mTermsText}
                      onChange={(e) => setMTermsText(e.target.value)}
                      placeholder="slop, broken, css"
                      className="h-10 rounded-[4px] px-3 text-xs outline-none"
                      style={{
                        backgroundColor: "var(--color-surface)",
                        border: "1px solid var(--color-border)",
                        color: "var(--color-ink)",
                      }}
                    />
                  </label>
                </div>
              )}
            </div>

            {mError && (
              <p className="text-xs font-medium" style={{ color: "var(--color-accent)" }}>
                {mError}
              </p>
            )}

            {user ? (
              <button
                type="submit"
                disabled={mSubmitting}
                className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[4px] text-sm font-semibold disabled:opacity-50"
                style={{
                  backgroundColor: "var(--color-accent)",
                  color: "var(--color-on-accent)",
                }}
              >
                <span>{mSubmitting ? "Posting…" : `Post to @${user.username}`}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <InlineAuthCard
                authMode={authMode}
                setAuthMode={setAuthMode}
                username={username}
                setUsername={setUsername}
                password={password}
                setPassword={setPassword}
                authLoading={authLoading}
                authError={authError}
                onSubmit={handleInlineAuth}
                headline="Claim your @username to post"
              />
            )}

            <p
              className="flex items-center justify-center gap-1.5 text-center text-[11px]"
              style={{ color: "var(--color-ink-muted)" }}
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--color-accent)" }} />
              <span>API keys, emails &amp; local paths are automatically redacted.</span>
            </p>
          </form>
        </section>
      ) : (
        /* ================================================================
           MODE 2: AI BULK IMPORT (AGENT PROMPT + JSON UPLOAD)
           ================================================================ */
        <div className="flex flex-col gap-4">
          {/* Step 1: Copy Agent Prompt */}
          <section
            className="flex flex-col gap-3.5 rounded-[4px] p-4 sm:p-5"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
            }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold"
                style={{
                  backgroundColor: "var(--color-accent)",
                  color: "var(--color-on-accent)",
                }}
              >
                1
              </span>
              <div>
                <h2 className="font-display text-base font-bold">Copy the fleet &amp; background prompt</h2>
                <p className="text-xs" style={{ color: "var(--color-ink-muted)" }}>
                  Paste into T3 Code, Claude Code, Codex, Cursor, or spin up a background agent to scan all your machines &amp; chat exports.
                </p>
              </div>
            </div>

            {/* 3-way Prompt Selector: Both Sides / Red Rage / Blue Beg & Love */}
            <div
              className="grid grid-cols-3 gap-1 rounded-[4px] p-1"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border)",
              }}
            >
              {(
                [
                  ["both", "Both Sides"],
                  ["rage", "Red · Rage"],
                  ["polite", "Blue · Beg & Love"],
                ] as const
              ).map(([kind, label]) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => {
                    setPromptKind(kind);
                    setCopiedPrompt(false);
                  }}
                  className="cursor-pointer rounded-[3px] py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.05em]"
                  style={{
                    backgroundColor:
                      promptKind === kind
                        ? kind === "polite"
                          ? "#1B4FD8"
                          : "var(--color-accent)"
                        : "transparent",
                    color:
                      promptKind === kind ? "#FAF6F0" : "var(--color-ink-muted)",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={copyPrompt}
                className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[4px] px-4 text-sm font-semibold sm:flex-none"
                style={{
                  backgroundColor: "var(--color-accent)",
                  color: "var(--color-on-accent)",
                }}
              >
                {copiedPrompt ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copiedPrompt ? "Prompt Copied!" : "Copy Agent Prompt"}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPromptText((v) => !v)}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-[4px] px-3.5 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink)",
                }}
              >
                <span>{showPromptText ? "Hide prompt" : "View prompt"}</span>
                {showPromptText ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={loadSample}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-[4px] px-3.5 text-xs font-medium"
                style={{ color: "var(--color-ink-muted)" }}
              >
                <Sparkles className="h-3.5 w-3.5" style={{ color: "var(--color-accent)" }} />
                <span>Try sample</span>
              </button>
            </div>

            <p
              className="flex items-center gap-1.5 text-[11px]"
              style={{ color: "var(--color-ink-muted)" }}
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--color-accent)" }} />
              <span>Read-only · Zero secrets leave your machine · Review &amp; uncheck quotes before publishing.</span>
            </p>

            {showPromptText && (
              <pre
                className="no-scrollbar max-h-[260px] overflow-auto rounded-[4px] p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink)",
                }}
              >
                {activePromptText}
              </pre>
            )}
          </section>

          {/* Step 2: Upload JSON */}
          <section
            className="flex flex-col gap-3.5 rounded-[4px] p-4 sm:p-5"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
            }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold"
                style={{
                  backgroundColor: "var(--color-ink)",
                  color: "var(--color-surface)",
                }}
              >
                2
              </span>
              <div>
                <h2 className="font-display text-base font-bold">Upload your JSON file</h2>
                <p className="text-xs" style={{ color: "var(--color-ink-muted)" }}>
                  Up to 100 roasts per upload (200/day). Secrets &amp; HTML are scrubbed automatically.
                </p>
              </div>
            </div>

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
              className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[4px] px-4 py-7 text-center transition-colors"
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
              <p className="text-sm font-semibold">Tap to choose my-insult-dossier.json</p>
              <p className="text-xs" style={{ color: "var(--color-ink-muted)" }}>
                or drag &amp; drop here · Max 1 MB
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

            <button
              type="button"
              onClick={() => setShowPasteBox((v) => !v)}
              className="self-start cursor-pointer text-xs font-medium underline"
              style={{ color: "var(--color-ink-muted)" }}
            >
              {showPasteBox ? "Hide raw JSON box" : "Or paste raw JSON instead"}
            </button>

            {showPasteBox && (
              <div className="flex flex-col gap-2.5">
                <textarea
                  value={rawJson}
                  onChange={(e) => {
                    setRawJson(e.target.value);
                    setPreview(null);
                  }}
                  rows={6}
                  placeholder='{ "schemaVersion": "insult-dossier/v1", ... }'
                  className="w-full rounded-[4px] p-3 font-mono text-xs outline-none focus:border-[var(--color-accent)]"
                  style={{
                    backgroundColor: "var(--color-ground)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-ink)",
                  }}
                />
                <button
                  type="button"
                  disabled={scanning || !rawJson.trim()}
                  onClick={() => void runSecurityScan()}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[4px] text-sm font-semibold disabled:opacity-50"
                  style={{
                    backgroundColor: "var(--color-ink)",
                    color: "var(--color-surface)",
                  }}
                >
                  <span>{scanning ? "Scanning…" : "Scan & Preview"}</span>
                </button>
              </div>
            )}

            {scanError && (
              <div
                className="flex items-start gap-2 rounded-[4px] p-3 text-xs"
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
          </section>

          {/* Step 3: Preview & Publish */}
          {preview && (
            <section
              className="flex flex-col gap-4 rounded-[4px] p-4 sm:p-5"
              style={{
                backgroundColor: "var(--color-surface)",
                border: "1.5px solid var(--color-accent)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <h2 className="font-display text-base font-bold">
                    Ready to publish ({keptCount} roasts)
                  </h2>
                </div>
                {preview.redactions.total > 0 && (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: "var(--color-accent-soft)",
                      color: "var(--color-accent)",
                    }}
                  >
                    {preview.redactions.total} sensitive item(s) auto-redacted
                  </span>
                )}
              </div>

              <div className="no-scrollbar flex max-h-[300px] flex-col gap-2 overflow-y-auto pr-1">
                {preview.exhibits.map((ex) => {
                  const isExcluded = excluded.has(ex.number);
                  return (
                    <label
                      key={ex.number}
                      className="flex cursor-pointer items-start gap-2.5 rounded-[4px] p-3 transition-opacity"
                      style={{
                        backgroundColor: "var(--color-ground)",
                        border: "1px solid var(--color-border)",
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
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                          <span style={{ color: "var(--color-accent)" }}>{ex.model}</span>
                          <span style={{ color: "var(--color-ink-muted)" }}>· {ex.severity}</span>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-sm font-medium leading-snug">
                          &ldquo;{ex.quote}&rdquo;
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>

              {!user ? (
                <InlineAuthCard
                  authMode={authMode}
                  setAuthMode={setAuthMode}
                  username={username}
                  setUsername={setUsername}
                  password={password}
                  setPassword={setPassword}
                  authLoading={authLoading}
                  authError={authError}
                  onSubmit={handleInlineAuth}
                  headline="Claim your @username to publish"
                />
              ) : (
                <button
                  type="button"
                  disabled={publishing || keptCount === 0}
                  onClick={() => void handlePublishJson()}
                  className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[4px] text-sm font-semibold disabled:opacity-50"
                  style={{
                    backgroundColor: "var(--color-accent)",
                    color: "var(--color-on-accent)",
                  }}
                >
                  <span>
                    {publishing
                      ? "Publishing…"
                      : `Publish ${keptCount} Roasts to @${user.username}`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              {publishError && (
                <p className="text-xs font-medium" style={{ color: "var(--color-accent)" }}>
                  {publishError}
                </p>
              )}
            </section>
          )}
        </div>
      )}
      </div>

      <SiteFooter />
    </div>
  );
}

function InlineAuthCard({
  authMode,
  setAuthMode,
  username,
  setUsername,
  password,
  setPassword,
  authLoading,
  authError,
  onSubmit,
  headline,
}: {
  authMode: "signup" | "login";
  setAuthMode: (m: "signup" | "login") => void;
  username: string;
  setUsername: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  authLoading: boolean;
  authError: string | null;
  onSubmit: (e: React.FormEvent) => void;
  headline: string;
}) {
  return (
    <div
      className="flex flex-col gap-3 rounded-[4px] p-4"
      style={{
        backgroundColor: "var(--color-ground)",
        border: "1px solid var(--color-accent)",
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold">{headline}</span>
        <button
          type="button"
          onClick={() => setAuthMode(authMode === "signup" ? "login" : "signup")}
          className="cursor-pointer text-xs font-semibold underline"
          style={{ color: "var(--color-accent)" }}
        >
          {authMode === "signup" ? "Have an account?" : "Need an account?"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="username (e.g. alex)"
          className="h-10 rounded-[4px] px-3 text-sm outline-none focus:border-[var(--color-accent)]"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            color: "var(--color-ink)",
          }}
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="password (min 6 chars)"
          className="h-10 rounded-[4px] px-3 text-sm outline-none focus:border-[var(--color-accent)]"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            color: "var(--color-ink)",
          }}
        />
      </div>

      {authError && (
        <p className="text-xs font-medium" style={{ color: "var(--color-accent)" }}>
          {authError}
        </p>
      )}

      <button
        type="button"
        disabled={authLoading || !username.trim() || password.length < 6}
        onClick={(e) => onSubmit(e)}
        className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[4px] text-sm font-semibold disabled:opacity-50"
        style={{
          backgroundColor: "var(--color-accent)",
          color: "var(--color-on-accent)",
        }}
      >
        <Lock className="h-3.5 w-3.5" />
        <span>
          {authLoading
            ? "Signing in…"
            : authMode === "signup"
            ? "Create Account & Continue"
            : "Sign In & Continue"}
        </span>
      </button>
    </div>
  );
}
