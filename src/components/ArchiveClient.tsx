"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  ChevronDown,
  ChevronUp,
  Flame,
  MessageSquare,
  Search,
  Share2,
  Shuffle,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { ArchiveAnalytics, Exhibit, Severity, TriggerCategory } from "@/data/types";
import {
  DeviceIdentity,
  getOrCreateBrowserDeviceIdentity,
} from "@/lib/device-tag";
import type { ExhibitSocialSummary, ReactionKey } from "@/lib/social-store";
import { Barcode } from "./Barcode";
import { ExhibitSocialPanel } from "./ExhibitSocialPanel";
import { ShareModal } from "./ShareModal";
import { TelemetrySection } from "./TelemetrySection";
import { TopNav } from "./TopNav";

function friendlyComputer(c: Exhibit["computer"]): string {
  if (c === "JOHNSAX") return "Windows Desktop";
  if (c === "vmi3718003") return "Cloud PC";
  return "MSI Laptop";
}

function severityMeta(sev: Severity): { label: string; solid?: boolean; accent?: boolean; amber?: boolean } {
  if (sev === "nuclear") return { label: "NUCLEAR", solid: true };
  if (sev === "direct_insult") return { label: "DIRECT INSULT", accent: true };
  if (sev === "roast") return { label: "ROAST", amber: true };
  return { label: "SCOLDING" };
}

export function ArchiveClient({
  exhibits,
  analytics,
  initialSummaries,
  persistenceMode: _persistenceMode,
}: {
  exhibits: Exhibit[];
  analytics: ArchiveAnalytics;
  initialSummaries: Record<string, ExhibitSocialSummary>;
  persistenceMode?: "neon-postgres" | "local-file" | "memory";
}) {
  const [device, setDevice] = useState<DeviceIdentity | null>(null);
  const [activeView, setActiveView] = useState<"feed" | "stats">("feed");
  const [summaries, setSummaries] = useState<Record<string, ExhibitSocialSummary>>(initialSummaries);
  const [shareExhibit, setShareExhibit] = useState<Exhibit | null>(null);
  const [expandedCommentId, setExpandedCommentId] = useState<string | null>(null);

  // Filters & sorting
  const [query, setQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [modelFilter, setModelFilter] = useState<string>("all");
  const [computerFilter, setComputerFilter] = useState<string>("all");
  const [triggerFilter, setTriggerFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"featured" | "recent" | "discussed" | "voted">("featured");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setDevice(getOrCreateBrowserDeviceIdentity());
  }, []);

  // Refresh live counts on mount so back-navigation shows latest votes/comments
  useEffect(() => {
    let active = true;
    fetch("/api/social/summary", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.summaries) {
          setSummaries(data.summaries);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSummaryChange = useCallback(
    (exhibitId: string, reactions: Record<ReactionKey, number>, commentCount: number) => {
      setSummaries((prev) => ({
        ...prev,
        [exhibitId]: { reactions, commentCount },
      }));
    },
    []
  );

  async function quickReact(exhibitId: string, reaction: ReactionKey) {
    if (!device) return;
    try {
      const res = await fetch(`/api/social/${encodeURIComponent(exhibitId)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-device-id": device.deviceId,
        },
        body: JSON.stringify({
          action: "react",
          reaction,
          deviceId: device.deviceId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        handleSummaryChange(exhibitId, data.reactions, data.comments.length);
      }
    } catch {
      // ignore network error
    }
  }

  const allModels = useMemo(
    () => Array.from(new Set(exhibits.map((e) => e.model))),
    [exhibits]
  );

  const filteredExhibits = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = exhibits.filter((e) => {
      if (severityFilter !== "all" && e.severity !== severityFilter) return false;
      if (modelFilter !== "all" && e.model !== modelFilter) return false;
      if (computerFilter !== "all" && e.computer !== computerFilter) return false;
      if (triggerFilter !== "all" && e.trigger !== triggerFilter) return false;
      if (q) {
        const hay = `${e.quote} ${e.whatHappened} ${e.model} ${e.computer} ${e.projectArea} ${e.terms.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "recent") {
        return b.timestampUtc.localeCompare(a.timestampUtc);
      }
      if (sortBy === "discussed") {
        const ac = summaries[a.id]?.commentCount || 0;
        const bc = summaries[b.id]?.commentCount || 0;
        return bc - ac || a.number - b.number;
      }
      if (sortBy === "voted") {
        const av = Object.values(summaries[a.id]?.reactions || {}).reduce((s, n) => s + n, 0);
        const bv = Object.values(summaries[b.id]?.reactions || {}).reduce((s, n) => s + n, 0);
        return bv - av || a.number - b.number;
      }
      // featured: nuclear first, then direct_insult, then curated order
      const weight = (s: Severity) =>
        s === "nuclear" ? 0 : s === "direct_insult" ? 1 : s === "roast" ? 2 : 3;
      return weight(a.severity) - weight(b.severity) || a.number - b.number;
    });
  }, [exhibits, query, severityFilter, modelFilter, computerFilter, triggerFilter, sortBy, summaries]);

  const hasActiveFilters =
    Boolean(query) ||
    severityFilter !== "all" ||
    modelFilter !== "all" ||
    computerFilter !== "all" ||
    triggerFilter !== "all";

  function clearFilters() {
    setQuery("");
    setSeverityFilter("all");
    setModelFilter("all");
    setComputerFilter("all");
    setTriggerFilter("all");
  }

  function jumpToFeedWithFilter(fn: () => void) {
    clearFilters();
    fn();
    setActiveView("feed");
    setTimeout(() => {
      document.getElementById("exhibits")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  }

  function openRandomRoast() {
    const pool = filteredExhibits.length > 0 ? filteredExhibits : exhibits;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) {
      setShareExhibit(picked);
    }
  }

  const peakHour = analytics.byHourWat.indexOf(Math.max(...analytics.byHourWat));
  const peakHour12 =
    peakHour === 0 ? "12 AM" : peakHour < 12 ? `${peakHour} AM` : peakHour === 12 ? "12 PM" : `${peakHour - 12} PM`;
  const topModel = analytics.byModel[0];
  const totalLiveComments = Object.values(summaries).reduce((s, x) => s + x.commentCount, 0);
  const totalLiveVotes = Object.values(summaries).reduce(
    (s, x) => s + Object.values(x.reactions).reduce((a, b) => a + b, 0),
    0
  );

  return (
    <div className="relative mx-auto max-w-[1360px] px-4 pb-24 pt-2 sm:px-8 sm:pb-16 sm:pt-4">
      {/* Archival Corner Crop Marks (Desktop) */}
      <span
        className="crop-corner hidden sm:block"
        style={{ top: 14, left: 14, borderWidth: "1px 0 0 1px" }}
      />
      <span
        className="crop-corner hidden sm:block"
        style={{ top: 14, right: 14, borderWidth: "1px 1px 0 0" }}
      />

      <TopNav
        domain={analytics.siteDomain}
        device={device}
        onRandomRoast={openRandomRoast}
      />

      {/* HERO SECTION: Compact & punchy on mobile, Rinat-Seif Dossier Pass + Hall of Shame Ledger on desktop */}
      <section
        className="grid grid-cols-1 items-start gap-6 py-6 sm:py-8 lg:grid-cols-12"
        style={{ borderBottom: "1px solid var(--color-border)" }}
      >
        {/* Left: Press-Pass Dossier */}
        <div
          className="flex flex-col gap-5 rounded-[2px] p-4 sm:p-6 lg:col-span-7"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1.5px solid var(--color-accent)",
          }}
        >
          <div
            className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em] sm:text-[11px]"
            style={{ color: "var(--color-accent)" }}
          >
            <span>2026 · PUBLIC AI ROAST ARCHIVE</span>
            <span
              className="hidden h-2 w-11 rounded-[2px] sm:inline-block"
              style={{ border: "1px solid var(--color-accent)" }}
            />
            <span>{exhibits.length} EXHIBITS PUBLISHED</span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-[200px_1fr]">
            {/* Vermilion Heat Plate */}
            <div
              className="flex flex-row items-center justify-between p-4 sm:min-h-[240px] sm:flex-col sm:items-start sm:p-5"
              style={{
                backgroundColor: "var(--color-accent)",
                color: "var(--color-on-accent)",
              }}
            >
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.1em] opacity-85">
                  AUDITED OUTBURSTS
                </div>
                <div className="mt-1 font-display text-5xl font-bold leading-none tracking-[-0.04em] sm:text-[62px]">
                  {analytics.totals.totalAngryEvents}
                </div>
              </div>
              <div
                className="text-right font-mono text-[10px] leading-snug sm:w-full sm:border-t sm:pt-3 sm:text-left sm:text-[11px]"
                style={{ borderColor: "rgba(250,246,240,0.35)" }}
              >
                {analytics.totals.totalHumanMessages.toLocaleString()} MESSAGES CHECKED
                <br />
                {analytics.totals.computersScanned} COMPUTERS · {analytics.totals.directInsultCount} DIRECT INSULTS
              </div>
            </div>

            {/* Editorial Pitch + Plain-English Key Facts */}
            <div className="flex flex-col justify-between gap-4">
              <div>
                <h1
                  className="font-display text-3xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-[46px]"
                  style={{ color: "var(--color-accent)" }}
                >
                  The AI Insult Dossier.
                </h1>
                <p
                  className="mt-2.5 text-sm leading-relaxed sm:font-mono sm:text-[13px]"
                  style={{ color: "var(--color-ink)" }}
                >
                  Every time I completely lost my patience and cooked an AI model in 2026. Scroll
                  the receipts, vote if it was deserved, drop anonymous comments with your device
                  tag, and export shareable PNG cards.
                </p>
              </div>

              <div
                className="grid grid-cols-[96px_1fr] gap-y-1.5 pt-3 font-mono text-[11px] uppercase tracking-[0.04em]"
                style={{ borderTop: "1px solid var(--color-border)" }}
              >
                <span style={{ color: "var(--color-ink-muted)" }}>MOST COOKED</span>
                <span className="font-semibold" style={{ color: "var(--color-accent)" }}>
                  {topModel?.model} ({topModel?.angryCount} TIMES)
                </span>
                <span style={{ color: "var(--color-ink-muted)" }}>PEAK RAGE</span>
                <span>AROUND {peakHour12} · ALSO LATE NIGHT</span>
                <span style={{ color: "var(--color-ink-muted)" }}>COMMUNITY</span>
                <span>
                  {totalLiveVotes} VOTES · {totalLiveComments} ANONYMOUS COMMENTS
                </span>
              </div>

              <Barcode seed="insult-dossier-2026" count={52} height={30} className="hidden sm:flex" />
            </div>
          </div>

          {/* Primary Switcher & Quick Actions */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 pt-3"
            style={{ borderTop: "1px solid var(--color-border)" }}
          >
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveView("feed");
                  document.getElementById("exhibits")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em]"
                style={{
                  backgroundColor:
                    activeView === "feed" ? "var(--color-accent)" : "transparent",
                  color:
                    activeView === "feed" ? "var(--color-on-accent)" : "var(--color-accent)",
                  border: "1px solid var(--color-accent)",
                }}
              >
                <Flame className="h-3.5 w-3.5" />
                Social Feed ({exhibits.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveView("stats");
                  document.getElementById("telemetry")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em]"
                style={{
                  backgroundColor:
                    activeView === "stats" ? "var(--color-accent)" : "transparent",
                  color:
                    activeView === "stats" ? "var(--color-on-accent)" : "var(--color-accent)",
                  border: "1px solid var(--color-accent)",
                }}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Stats &amp; Patterns
              </button>
            </div>

            <span
              className="font-mono text-[10px] uppercase"
              style={{ color: "var(--color-ink-muted)" }}
            >
              {device ? `YOUR TAG: ${device.tagCode} · NO LOGIN NEEDED` : "ANONYMOUS · NO LOGIN"}
            </span>
          </div>
        </div>

        {/* Right: Hall of Shame Quick Leaderboard */}
        <div id="hall-of-shame" className="flex flex-col gap-3 lg:col-span-5">
          <div className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.08em]">
            <span style={{ color: "var(--color-accent)", fontWeight: 600 }}>
              HALL OF SHAME · MOST ROASTED AI
            </span>
            <span style={{ color: "var(--color-ink-muted)" }}>TAP TO FILTER</span>
          </div>

          <div style={{ borderTop: "1px solid var(--color-border)" }}>
            {analytics.byModel.slice(0, 6).map((m, idx) => (
              <button
                key={m.model}
                type="button"
                onClick={() => jumpToFeedWithFilter(() => setModelFilter(m.model))}
                className="grid w-full cursor-pointer grid-cols-[62px_1fr_auto] items-center gap-3 py-3 text-left transition-colors hover:bg-[var(--color-surface)]"
                style={{ borderBottom: "1px solid var(--color-border)" }}
              >
                <span
                  className="font-mono text-[11px] font-semibold"
                  style={{ color: idx < 2 ? "var(--color-accent)" : "var(--color-ink-muted)" }}
                >
                  RANK 0{idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="truncate font-display text-[15px] font-bold">{m.model}</div>
                  <div
                    className="truncate font-mono text-[10px] uppercase"
                    style={{ color: "var(--color-ink-muted)" }}
                  >
                    {m.signatureSin}
                  </div>
                </div>
                <span
                  className="shrink-0 rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em]"
                  style={{
                    backgroundColor:
                      idx === 0
                        ? "var(--color-accent)"
                        : idx < 3
                        ? "var(--color-accent-soft)"
                        : "var(--color-surface-muted)",
                    color:
                      idx === 0
                        ? "var(--color-on-accent)"
                        : idx < 3
                        ? "var(--color-accent)"
                        : "var(--color-ink-muted)",
                    border: `1px solid ${idx < 3 ? "var(--color-accent)" : "var(--color-border)"}`,
                  }}
                >
                  {m.angryCount} HITS
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* STATS TAB (on mobile toggleable; on desktop shown when Stats tab active OR always reachable via nav) */}
      {activeView === "stats" && (
        <TelemetrySection
          analytics={analytics}
          onFilterByModel={(model) => jumpToFeedWithFilter(() => setModelFilter(model))}
          onFilterByComputer={(comp) => jumpToFeedWithFilter(() => setComputerFilter(comp))}
          onFilterByTrigger={(trig) => jumpToFeedWithFilter(() => setTriggerFilter(trig))}
          onFilterByTerm={(term) => jumpToFeedWithFilter(() => setQuery(term))}
        />
      )}

      {/* SOCIAL FEED SECTION (Shown first by default!) */}
      <section id="exhibits" className="flex flex-col gap-5 pt-6 sm:pt-8">
        {/* Sticky Feed Controls */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em]"
                style={{
                  backgroundColor: "var(--color-accent)",
                  color: "var(--color-on-accent)",
                }}
              >
                LIVE FEED
              </span>
              <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                The Receipts ({filteredExhibits.length})
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                  style={{ color: "var(--color-ink-muted)" }}
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search quotes, insults, models…"
                  className="w-full rounded-[2px] py-2 pl-8 pr-3 font-mono text-xs outline-none focus:border-[var(--color-accent)]"
                  style={{
                    backgroundColor: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-ink)",
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] px-3 py-2 font-mono text-[11px] font-semibold uppercase"
                style={{
                  backgroundColor:
                    showFilters || hasActiveFilters
                      ? "var(--color-accent-soft)"
                      : "var(--color-surface)",
                  color:
                    showFilters || hasActiveFilters ? "var(--color-accent)" : "var(--color-ink)",
                  border: `1px solid ${
                    showFilters || hasActiveFilters ? "var(--color-accent)" : "var(--color-border)"
                  }`,
                }}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Filters</span>
              </button>
            </div>
          </div>

          {/* Horizontal Thumb-Friendly Quick Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                ["featured", "Top Roasts"],
                ["recent", "Newest"],
                ["voted", "Most Voted"],
                ["discussed", "Most Commented"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSortBy(k)}
                className="shrink-0 cursor-pointer rounded-[2px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em]"
                style={{
                  backgroundColor: sortBy === k ? "var(--color-ink)" : "var(--color-surface)",
                  color: sortBy === k ? "var(--color-surface)" : "var(--color-ink)",
                  border: `1px solid ${sortBy === k ? "var(--color-ink)" : "var(--color-border)"}`,
                }}
              >
                {label}
              </button>
            ))}

            <span className="h-4 w-px shrink-0" style={{ backgroundColor: "var(--color-border)" }} />

            {(
              [
                ["all", "All"],
                ["nuclear", "Nuclear"],
                ["direct_insult", "Direct Insults"],
                ["roast", "Roasts"],
                ["scolding", "Scoldings"],
              ] as const
            ).map(([sev, label]) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className="shrink-0 cursor-pointer rounded-[2px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em]"
                style={{
                  backgroundColor:
                    severityFilter === sev ? "var(--color-accent)" : "var(--color-surface)",
                  color:
                    severityFilter === sev ? "var(--color-on-accent)" : "var(--color-ink-muted)",
                  border: `1px solid ${
                    severityFilter === sev ? "var(--color-accent)" : "var(--color-border)"
                  }`,
                }}
              >
                {label}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[2px] px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase"
                style={{
                  color: "var(--color-accent)",
                  border: "1px dashed var(--color-accent)",
                }}
              >
                <X className="h-3 w-3" /> Reset
              </button>
            )}
          </div>

          {/* Expandable Model / Computer / Trigger Filter Drawer */}
          {showFilters && (
            <div
              className="grid grid-cols-1 gap-3 rounded-[2px] p-4 sm:grid-cols-3"
              style={{
                backgroundColor: "var(--color-surface)",
                border: "1px solid var(--color-border)",
              }}
            >
              <label className="flex flex-col gap-1 font-mono text-[11px] uppercase">
                <span style={{ color: "var(--color-ink-muted)" }}>AI Model</span>
                <select
                  value={modelFilter}
                  onChange={(e) => setModelFilter(e.target.value)}
                  className="rounded-[2px] px-2.5 py-2 text-xs"
                  style={{
                    backgroundColor: "var(--color-ground)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-ink)",
                  }}
                >
                  <option value="all">All Models</option>
                  {allModels.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 font-mono text-[11px] uppercase">
                <span style={{ color: "var(--color-ink-muted)" }}>Computer</span>
                <select
                  value={computerFilter}
                  onChange={(e) => setComputerFilter(e.target.value)}
                  className="rounded-[2px] px-2.5 py-2 text-xs"
                  style={{
                    backgroundColor: "var(--color-ground)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-ink)",
                  }}
                >
                  <option value="all">All Computers</option>
                  <option value="JOHNSAX">Windows Desktop (JOHNSAX)</option>
                  <option value="vmi3718003">Cloud PC (vmi3718003)</option>
                  <option value="MSI">MSI Laptop</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 font-mono text-[11px] uppercase">
                <span style={{ color: "var(--color-ink-muted)" }}>What Set Me Off</span>
                <select
                  value={triggerFilter}
                  onChange={(e) => setTriggerFilter(e.target.value)}
                  className="rounded-[2px] px-2.5 py-2 text-xs"
                  style={{
                    backgroundColor: "var(--color-ground)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-ink)",
                  }}
                >
                  <option value="all">All Triggers</option>
                  {analytics.byTrigger.map((t) => (
                    <option key={t.category} value={t.category}>
                      {t.category}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>

        {/* Exhibit Social Feed Grid (1-col mobile, 2-col desktop) */}
        {filteredExhibits.length === 0 ? (
          <div
            className="flex flex-col items-center gap-3 rounded-[2px] p-10 text-center"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
            }}
          >
            <p className="font-display text-lg font-bold">No exhibits match those filters.</p>
            <button
              type="button"
              onClick={clearFilters}
              className="cursor-pointer rounded-[2px] px-4 py-2 font-mono text-xs font-semibold uppercase"
              style={{
                backgroundColor: "var(--color-accent)",
                color: "var(--color-on-accent)",
              }}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredExhibits.map((exhibit) => {
              const sev = severityMeta(exhibit.severity);
              const exNo = String(exhibit.number).padStart(3, "0");
              const summary = summaries[exhibit.id] || {
                reactions: { deserved: 0, cooked: 0, models_fault: 0, too_harsh: 0 },
                commentCount: 0,
              };
              const isCommentsOpen = expandedCommentId === exhibit.id;

              return (
                <article
                  key={exhibit.id}
                  className="flex flex-col justify-between gap-4 rounded-[2px] p-4 transition-colors sm:p-6"
                  style={{
                    backgroundColor: "var(--color-surface)",
                    border:
                      exhibit.severity === "nuclear"
                        ? "1.5px solid var(--color-accent)"
                        : "1px solid var(--color-border)",
                  }}
                >
                  <div className="flex flex-col gap-3.5">
                    {/* Post Header */}
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 pb-3"
                      style={{ borderBottom: "1px solid var(--color-border)" }}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          href={`/exhibit/${exhibit.id}`}
                          className="rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] no-underline"
                          style={{
                            backgroundColor: "var(--color-ink)",
                            color: "var(--color-surface)",
                          }}
                        >
                          № {exNo}
                        </Link>
                        <span
                          className="rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em]"
                          style={{
                            backgroundColor: sev.solid
                              ? "var(--color-accent)"
                              : sev.accent
                              ? "var(--color-accent-soft)"
                              : "transparent",
                            color: sev.solid
                              ? "var(--color-on-accent)"
                              : sev.accent
                              ? "var(--color-accent)"
                              : sev.amber
                              ? "var(--color-amber)"
                              : "var(--color-ink-muted)",
                            border: `1px solid ${
                              sev.solid || sev.accent
                                ? "var(--color-accent)"
                                : sev.amber
                                ? "var(--color-amber)"
                                : "var(--color-border)"
                            }`,
                          }}
                        >
                          {sev.label}
                        </span>
                        <span
                          className="rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase"
                          style={{
                            backgroundColor: "var(--color-surface-muted)",
                            color: "var(--color-ink)",
                          }}
                        >
                          {exhibit.model}
                        </span>
                      </div>

                      <span
                        className="font-mono text-[11px]"
                        style={{ color: "var(--color-ink-muted)" }}
                      >
                        {exhibit.dateLabel} · {exhibit.timeWatLabel}
                      </span>
                    </div>

                    {/* Verbatim Quote (clickable to open full exhibit thread) */}
                    <Link href={`/exhibit/${exhibit.id}`} className="no-underline">
                      <blockquote
                        className="font-display text-lg font-bold leading-snug tracking-[-0.015em] transition-colors hover:text-[var(--color-accent)] sm:text-[21px]"
                        style={{ color: "var(--color-ink)" }}
                      >
                        &ldquo;{exhibit.quote}&rdquo;
                      </blockquote>
                    </Link>

                    {/* Plain-English Context */}
                    <p
                      className="pl-3 font-mono text-xs leading-relaxed sm:text-[13px]"
                      style={{
                        borderLeft: "2px solid var(--color-accent)",
                        color: "var(--color-ink-muted)",
                      }}
                    >
                      <strong style={{ color: "var(--color-ink)" }}>Why I snapped:</strong>{" "}
                      {exhibit.whatHappened}
                    </p>

                    {/* Subtle metadata tags */}
                    <div
                      className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.05em]"
                      style={{ color: "var(--color-ink-muted)" }}
                    >
                      <span>{friendlyComputer(exhibit.computer)}</span>
                      <span>·</span>
                      <span>{exhibit.projectArea}</span>
                      <span>·</span>
                      <span>{exhibit.inputStyle === "voice" ? "Voice Dictated" : "Typed"}</span>
                    </div>
                  </div>

                  {/* Social Action Footer */}
                  <div className="flex flex-col gap-3">
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 pt-3"
                      style={{ borderTop: "1px solid var(--color-border)" }}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => quickReact(exhibit.id, "deserved")}
                          className="cursor-pointer rounded-[2px] px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase transition-colors hover:border-[var(--color-accent)]"
                          style={{
                            backgroundColor: "var(--color-ground)",
                            border: "1px solid var(--color-border)",
                            color: "var(--color-ink)",
                          }}
                        >
                          Deserved · {summary.reactions.deserved}
                        </button>

                        <button
                          type="button"
                          onClick={() => quickReact(exhibit.id, "cooked")}
                          className="cursor-pointer rounded-[2px] px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase transition-colors hover:border-[var(--color-accent)]"
                          style={{
                            backgroundColor: "var(--color-ground)",
                            border: "1px solid var(--color-border)",
                            color: "var(--color-ink)",
                          }}
                        >
                          Cooked · {summary.reactions.cooked}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCommentId(isCommentsOpen ? null : exhibit.id)
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase transition-colors"
                          style={{
                            backgroundColor: isCommentsOpen
                              ? "var(--color-accent-soft)"
                              : "var(--color-ground)",
                            border: `1px solid ${
                              isCommentsOpen ? "var(--color-accent)" : "var(--color-border)"
                            }`,
                            color: isCommentsOpen ? "var(--color-accent)" : "var(--color-ink)",
                          }}
                        >
                          <MessageSquare className="h-3 w-3" />
                          <span>{summary.commentCount}</span>
                          {isCommentsOpen ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          )}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShareExhibit(exhibit)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors hover:bg-[var(--color-accent)] hover:text-[var(--color-on-accent)]"
                        style={{
                          backgroundColor: "transparent",
                          border: "1px solid var(--color-accent)",
                          color: "var(--color-accent)",
                        }}
                      >
                        <Share2 className="h-3 w-3" />
                        Share PNG
                      </button>
                    </div>

                    {/* Inline Expandable Anonymous Comments */}
                    {isCommentsOpen && (
                      <div className="pt-1">
                        <ExhibitSocialPanel
                          exhibitId={exhibit.id}
                          device={device}
                          compact
                          onSummaryChange={handleSummaryChange}
                        />
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Also show full Telemetry below the feed on desktop when in Feed mode so visitors scrolling down see everything */}
      {activeView === "feed" && (
        <div className="mt-10">
          <TelemetrySection
            analytics={analytics}
            onFilterByModel={(model) => jumpToFeedWithFilter(() => setModelFilter(model))}
            onFilterByComputer={(comp) => jumpToFeedWithFilter(() => setComputerFilter(comp))}
            onFilterByTrigger={(trig) => jumpToFeedWithFilter(() => setTriggerFilter(trig))}
            onFilterByTerm={(term) => jumpToFeedWithFilter(() => setQuery(term))}
          />
        </div>
      )}

      {/* Footer */}
      <footer
        className="mt-10 flex flex-wrap items-center justify-between gap-3 pt-5 font-mono text-[11px]"
        style={{
          borderTop: "1px solid var(--color-border)",
          color: "var(--color-ink-muted)",
        }}
      >
        <span>
          INSULT.CHESTERSTUDIOS.COM · PUBLIC AI TRIBUNAL ({analytics.dateRange.first} –{" "}
          {analytics.dateRange.last})
        </span>
        <span>ANONYMOUS COMMENTS &amp; VERDICTS · NO LOGIN REQUIRED</span>
      </footer>

      {/* Mobile Bottom Social Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-3 sm:hidden"
        style={{
          backgroundColor: "var(--color-surface)",
          borderTop: "1.5px solid var(--color-accent)",
        }}
      >
        <button
          type="button"
          onClick={() => {
            setActiveView("feed");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex cursor-pointer flex-col items-center justify-center gap-0.5 py-2.5 font-mono text-[10px] font-semibold uppercase"
          style={{
            color: activeView === "feed" ? "var(--color-accent)" : "var(--color-ink-muted)",
          }}
        >
          <Flame className="h-4 w-4" />
          Feed
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveView("stats");
            setTimeout(() => {
              document.getElementById("telemetry")?.scrollIntoView({ behavior: "smooth" });
            }, 60);
          }}
          className="flex cursor-pointer flex-col items-center justify-center gap-0.5 py-2.5 font-mono text-[10px] font-semibold uppercase"
          style={{
            color: activeView === "stats" ? "var(--color-accent)" : "var(--color-ink-muted)",
          }}
        >
          <BarChart3 className="h-4 w-4" />
          Stats
        </button>

        <button
          type="button"
          onClick={openRandomRoast}
          className="flex cursor-pointer flex-col items-center justify-center gap-0.5 py-2.5 font-mono text-[10px] font-semibold uppercase"
          style={{ color: "var(--color-ink-muted)" }}
        >
          <Shuffle className="h-4 w-4" />
          Random PNG
        </button>
      </nav>

      {/* PNG Receipt Share Studio Modal */}
      {shareExhibit && (
        <ShareModal exhibit={shareExhibit} onClose={() => setShareExhibit(null)} />
      )}
    </div>
  );
}
