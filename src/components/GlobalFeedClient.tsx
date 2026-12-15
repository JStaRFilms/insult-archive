"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Cpu,
  Flame,
  HeartHandshake,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Share2,
  Trophy,
  User,
  X,
} from "lucide-react";
import type { AuthSessionUser, Exhibit, PublicUser, Severity } from "@/data/types";
import { DeviceIdentity, getOrCreateBrowserDeviceIdentity } from "@/lib/device-tag";
import type { GlobalModelLeaderboardRow } from "@/lib/dossier-store";
import {
  getReactionLabels,
  getSeverityDisplay,
  isPoliteExhibit,
  type UiPolarity,
} from "@/lib/polarity-ui";
import type { ExhibitSocialSummary, ReactionKey } from "@/lib/social-store";
import { ExhibitSocialPanel } from "./ExhibitSocialPanel";
import { OwnerExhibitModal } from "./OwnerExhibitModal";
import { ShareModal } from "./ShareModal";
import { SiteFooter } from "./SiteFooter";
import { TopNav } from "./TopNav";
import { UserAvatar } from "./UserAvatar";

export function GlobalFeedClient({
  exhibits: initialExhibits,
  dossiers,
  modelLeaderboard,
  platformTotals,
  initialSummaries,
  currentUser,
  domain = "insult.jstarstudios.com",
}: {
  exhibits: Exhibit[];
  dossiers: PublicUser[];
  modelLeaderboard: GlobalModelLeaderboardRow[];
  platformTotals: {
    dossiersCount: number;
    exhibitsCount: number;
    auditedOutbursts: number;
    nuclearCount: number;
    politeCount?: number;
  };
  initialSummaries: Record<string, ExhibitSocialSummary>;
  currentUser: AuthSessionUser | null;
  domain?: string;
}) {
  const [exhibits, setExhibits] = useState<Exhibit[]>(initialExhibits);
  const [polarity, setPolarity] = useState<UiPolarity>("rage");
  const [device, setDevice] = useState<DeviceIdentity | null>(null);
  const [activeTab, setActiveTab] = useState<"feed" | "shame" | "models">("feed");
  const [summaries, setSummaries] = useState<Record<string, ExhibitSocialSummary>>(initialSummaries);
  const [myReactionsMap, setMyReactionsMap] = useState<Record<string, ReactionKey[]>>({});
  const [shareExhibit, setShareExhibit] = useState<Exhibit | null>(null);
  const [editingExhibit, setEditingExhibit] = useState<Exhibit | null>(null);
  const [expandedCommentId, setExpandedCommentId] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [modelFilter, setModelFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"trending" | "recent" | "discussed" | "voted">("trending");

  useEffect(() => {
    setExhibits(initialExhibits);
  }, [initialExhibits]);

  useEffect(() => {
    setDevice(getOrCreateBrowserDeviceIdentity());
    const params = new URLSearchParams(window.location.search);
    if (params.get("side") === "blue" || params.get("polarity") === "polite") {
      setPolarity("polite");
    }
  }, []);

  useEffect(() => {
    if (polarity === "polite") {
      document.documentElement.setAttribute("data-polarity", "polite");
    } else {
      document.documentElement.removeAttribute("data-polarity");
    }
    return () => {
      document.documentElement.removeAttribute("data-polarity");
    };
  }, [polarity]);

  const rageExhibits = useMemo(() => exhibits.filter((e) => !isPoliteExhibit(e)), [exhibits]);
  const politeExhibits = useMemo(() => exhibits.filter((e) => isPoliteExhibit(e)), [exhibits]);
  const sideExhibits = polarity === "polite" ? politeExhibits : rageExhibits;

  const sideModelLeaderboard = useMemo(() => {
    if (polarity === "rage" && modelLeaderboard.length > 0) {
      return modelLeaderboard;
    }
    const map = new Map<
      string,
      { model: string; provider: string; exhibitCount: number; nuclearCount: number; directInsultCount: number; users: Set<string> }
    >();
    for (const ex of sideExhibits) {
      const existing = map.get(ex.model) || {
        model: ex.model,
        provider: ex.provider,
        exhibitCount: 0,
        nuclearCount: 0,
        directInsultCount: 0,
        users: new Set<string>(),
      };
      existing.exhibitCount += 1;
      if (ex.severity === "nuclear") existing.nuclearCount += 1;
      if (ex.severity === "direct_insult") existing.directInsultCount += 1;
      existing.users.add(ex.username || "john");
      map.set(ex.model, existing);
    }
    return Array.from(map.values())
      .map((r) => ({
        model: r.model,
        provider: r.provider,
        exhibitCount: r.exhibitCount,
        nuclearCount: r.nuclearCount,
        directInsultCount: r.directInsultCount,
        userCount: r.users.size,
      }))
      .sort((a, b) => b.exhibitCount - a.exhibitCount);
  }, [polarity, modelLeaderboard, sideExhibits]);

  useEffect(() => {
    let active = true;
    fetch("/api/social/summary", {
      headers: device ? { "x-device-id": device.deviceId } : {},
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.summaries) setSummaries(data.summaries);
        if (data.myReactionsByExhibit) setMyReactionsMap(data.myReactionsByExhibit);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [device]);

  const handleSummaryChange = useCallback(
    (
      exhibitId: string,
      reactions: Record<ReactionKey, number>,
      commentCount: number,
      myReactions?: ReactionKey[]
    ) => {
      setSummaries((prev) => ({
        ...prev,
        [exhibitId]: { reactions, commentCount },
      }));
      if (myReactions) {
        setMyReactionsMap((prev) => ({ ...prev, [exhibitId]: myReactions }));
      }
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
        body: JSON.stringify({ action: "react", reaction, deviceId: device.deviceId }),
      });
      if (res.ok) {
        const data = await res.json();
        handleSummaryChange(exhibitId, data.reactions, data.comments.length, data.myReactions);
      }
    } catch {
      // ignore
    }
  }

  const filteredExhibits = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = sideExhibits.filter((e) => {
      if (activeTab === "shame" && e.severity !== "nuclear") return false;
      if (activeTab === "feed" && severityFilter !== "all" && e.severity !== severityFilter) {
        return false;
      }
      if (modelFilter !== "all" && e.model !== modelFilter) return false;
      if (q) {
        const hay = `${e.quote} ${e.whatHappened} ${e.model} ${e.username || ""} ${e.terms.join(
          " "
        )}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "recent") return b.timestampUtc.localeCompare(a.timestampUtc);
      if (sortBy === "discussed") {
        const ac = summaries[a.id]?.commentCount || 0;
        const bc = summaries[b.id]?.commentCount || 0;
        return bc - ac || b.timestampUtc.localeCompare(a.timestampUtc);
      }
      if (sortBy === "voted") {
        const av = Object.values(summaries[a.id]?.reactions || {}).reduce((s, n) => s + n, 0);
        const bv = Object.values(summaries[b.id]?.reactions || {}).reduce((s, n) => s + n, 0);
        return bv - av || b.timestampUtc.localeCompare(a.timestampUtc);
      }
      const weight = (s: Severity) =>
        s === "nuclear" ? 0 : s === "direct_insult" ? 1 : s === "roast" ? 2 : 3;
      const aScore =
        Object.values(summaries[a.id]?.reactions || {}).reduce((s, n) => s + n, 0) * 2 +
        (summaries[a.id]?.commentCount || 0) * 3;
      const bScore =
        Object.values(summaries[b.id]?.reactions || {}).reduce((s, n) => s + n, 0) * 2 +
        (summaries[b.id]?.commentCount || 0) * 3;
      return bScore - aScore || weight(a.severity) - weight(b.severity) || a.number - b.number;
    });
  }, [sideExhibits, activeTab, query, severityFilter, modelFilter, sortBy, summaries]);

  function openRandomRoast() {
    const pool = filteredExhibits.length > 0 ? filteredExhibits : sideExhibits;
    const candidates =
      shareExhibit && pool.length > 1
        ? pool.filter((e) => e.id !== shareExhibit.id)
        : pool;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    if (picked) setShareExhibit(picked);
  }

  async function quickArchive(ex: Exhibit) {
    try {
      const res = await fetch(`/api/exhibit/${encodeURIComponent(ex.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived: true }),
      });
      if (res.ok) {
        setExhibits((prev) => prev.filter((item) => item.id !== ex.id));
      }
    } catch {
      // ignore
    }
  }

  const topModel = sideModelLeaderboard[0];
  const isBlue = polarity === "polite";
  const reactionLabels = getReactionLabels(polarity);

  return (
    <div className="relative mx-auto max-w-[1320px] px-4 pb-24 sm:px-8 sm:pb-16 sm:pt-4">
      <TopNav
        domain={domain}
        device={device}
        currentUser={currentUser}
        onRandomRoast={openRandomRoast}
      />

      {/* ================================================================
          MOBILE COMPACT HERO + RED/BLUE FLIP + STORIES STRIP (< 640px)
         ================================================================ */}
      <section
        className="-mx-4 px-4 pb-3.5 pt-3.5 sm:hidden"
        style={{
          backgroundColor: "var(--color-surface)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        {/* Dual-Polarity Red vs Blue Side Toggle */}
        <div
          className="mb-3 grid grid-cols-2 gap-1 rounded-[3px] p-1"
          style={{
            backgroundColor: "var(--color-ground)",
            border: "1px solid var(--color-border)",
          }}
        >
          <button
            type="button"
            onClick={() => {
              setPolarity("rage");
              setSeverityFilter("all");
              setModelFilter("all");
            }}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em]"
            style={{
              backgroundColor: !isBlue ? "#C22B24" : "transparent",
              color: !isBlue ? "#FAF6F0" : "var(--color-ink-muted)",
            }}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Rage ({rageExhibits.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPolarity("polite");
              setSeverityFilter("all");
              setModelFilter("all");
            }}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em]"
            style={{
              backgroundColor: isBlue ? "#1B4FD8" : "transparent",
              color: isBlue ? "#F7FAFF" : "var(--color-ink-muted)",
            }}
          >
            <HeartHandshake className="h-3.5 w-3.5" />
            <span>Beg &amp; Love ({politeExhibits.length})</span>
          </button>
        </div>

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-[20px] font-bold leading-tight tracking-[-0.02em]">
              {isBlue ? "The Polite & Begging Side" : "AI Insult Social Feed"}
            </h1>
            <p className="mt-1 text-xs leading-snug" style={{ color: "var(--color-ink-muted)" }}>
              {isBlue
                ? "Abnormally polite begging, glazing, and love letters to AI models."
                : "Real developer roasts at AI models. Copy the agent prompt & drop yours."}
            </p>
          </div>
          <Link
            href={isBlue ? "/upload?side=blue" : "/upload"}
            className="inline-flex shrink-0 items-center gap-1 rounded-[2px] px-2.5 py-2 font-mono text-[10px] font-bold uppercase no-underline"
            style={{
              backgroundColor: "var(--color-accent)",
              color: "var(--color-on-accent)",
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Drop Yours
          </Link>
        </div>

        {/* Stories-style horizontal strip of user dossiers */}
        <div className="no-scrollbar -mx-4 mt-3.5 flex items-center gap-3 overflow-x-auto px-4 pb-0.5">
          <Link
            href="/upload"
            className="flex shrink-0 flex-col items-center gap-1 no-underline"
          >
            <div
              className="flex h-12 w-12 items-center justify-center rounded-[4px]"
              style={{
                backgroundColor: "var(--color-accent-soft)",
                border: "1.5px dashed var(--color-accent)",
                color: "var(--color-accent)",
              }}
            >
              <Plus className="h-5 w-5" />
            </div>
            <span className="font-mono text-[10px] font-semibold" style={{ color: "var(--color-accent)" }}>
              + You
            </span>
          </Link>

          {dossiers.map((d) => (
            <Link
              key={d.username}
              href={`/${d.username}`}
              className="flex shrink-0 flex-col items-center gap-1 no-underline"
            >
              <div className="relative">
                <UserAvatar
                  username={d.username}
                  displayName={d.displayName}
                  avatarUrl={d.avatarUrl}
                  accentHex={d.accentHex}
                  size="md"
                />
                <span
                  className="absolute -bottom-1 -right-1 rounded-[2px] px-1 font-mono text-[9px] font-bold leading-tight"
                  style={{
                    backgroundColor: "var(--color-accent)",
                    color: "var(--color-on-accent)",
                  }}
                >
                  {d.totalAngryEvents}
                </span>
              </div>
              <span
                className="max-w-[60px] truncate font-mono text-[10px] font-semibold"
                style={{ color: "var(--color-ink)" }}
              >
                @{d.username}
              </span>
            </Link>
          ))}
        </div>

        {/* Mobile Segmented Switcher */}
        <div
          className="mt-3.5 grid grid-cols-3 gap-1 rounded-[3px] p-1"
          style={{
            backgroundColor: "var(--color-ground)",
            border: "1px solid var(--color-border)",
          }}
        >
          {(
            [
              ["feed", `Feed (${sideExhibits.length})`],
              ["shame", isBlue ? "Hall of Glaze" : "Hall of Shame"],
              ["models", "Top Models"],
            ] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className="cursor-pointer rounded-[2px] py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em]"
              style={{
                backgroundColor: activeTab === tab ? "var(--color-accent)" : "transparent",
                color: activeTab === tab ? "var(--color-on-accent)" : "var(--color-ink-muted)",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* ================================================================
          DESKTOP SOCIAL LANDING HERO (>= 640px)
         ================================================================ */}
      <section
        className="hidden grid-cols-1 items-stretch gap-6 py-8 sm:grid lg:grid-cols-12"
        style={{ borderBottom: "1px solid var(--color-border)" }}
      >
        <div
          className="flex flex-col justify-between gap-5 rounded-[2px] p-6 lg:col-span-7"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1.5px solid var(--color-accent)",
          }}
        >
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex items-center gap-1 rounded-[3px] p-1"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-border)",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setPolarity("rage");
                    setSeverityFilter("all");
                    setModelFilter("all");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.06em]"
                  style={{
                    backgroundColor: !isBlue ? "#C22B24" : "transparent",
                    color: !isBlue ? "#FAF6F0" : "var(--color-ink-muted)",
                  }}
                >
                  <Flame className="h-3.5 w-3.5" />
                  <span>Red · Rage ({rageExhibits.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPolarity("polite");
                    setSeverityFilter("all");
                    setModelFilter("all");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.06em]"
                  style={{
                    backgroundColor: isBlue ? "#1B4FD8" : "transparent",
                    color: isBlue ? "#F7FAFF" : "var(--color-ink-muted)",
                  }}
                >
                  <HeartHandshake className="h-3.5 w-3.5" />
                  <span>Blue · Beg &amp; Love ({politeExhibits.length})</span>
                </button>
              </div>
              <span
                className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em]"
                style={{ color: "var(--color-accent)" }}
              >
                {platformTotals.dossiersCount} DOSSIER{platformTotals.dossiersCount === 1 ? "" : "S"} LIVE
              </span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] xl:text-[46px]">
              {isBlue
                ? "Every Time a Human Begged or Loved an AI."
                : "Every Time an AI Model Got Cooked."}
            </h1>

            <p className="max-w-xl text-sm leading-relaxed" style={{ color: "var(--color-ink-muted)" }}>
              {isBlue
                ? "The abnormally polite Blue Side: desperate pleading, overly respectful apologies, pure glazing, and unhinged gratitude sent to AI agents. Flip back to Red anytime."
                : "A public social archive of real developer meltdowns at AI coding agents. Copy one prompt, let your own agent audit your chat history into scrubbed JSON, claim your dossier, and export PNG receipts."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={isBlue ? "/upload?side=blue" : "/upload"}
              className="inline-flex h-11 items-center gap-2 rounded-[2px] px-5 font-mono text-xs font-semibold uppercase tracking-[0.08em] no-underline"
              style={{
                backgroundColor: "var(--color-accent)",
                color: "var(--color-on-accent)",
              }}
            >
              <Plus className="h-4 w-4" />
              <span>{isBlue ? "Drop a Beg / Glaze Receipt" : "Copy Agent Prompt & Drop Yours"}</span>
            </Link>

            <Link
              href={isBlue ? "/john?side=blue" : "/john"}
              className="inline-flex h-11 items-center gap-2 rounded-[2px] px-4 font-mono text-xs font-semibold uppercase tracking-[0.06em] no-underline"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border-strong)",
                color: "var(--color-ink)",
              }}
            >
              <span>Browse @john&apos;s {isBlue ? "Blue Side" : "Dossier"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            {!currentUser && (
              <Link
                href="/signup"
                className="font-mono text-xs font-semibold uppercase underline"
                style={{ color: "var(--color-accent)" }}
              >
                Claim @username →
              </Link>
            )}
          </div>

          <div
            className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-3 font-mono text-[11px]"
            style={{
              borderTop: "1px solid var(--color-border)",
              color: "var(--color-ink-muted)",
            }}
          >
            <span className="uppercase tracking-[0.06em]">Built by JStar:</span>
            <a
              href="https://jstarstudios.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-semibold no-underline hover:underline"
              style={{ color: "var(--color-ink)" }}
            >
              <span>jstarstudios.com</span>
              <ArrowUpRight className="h-3 w-3" style={{ color: "var(--color-accent)" }} />
            </a>
            <span style={{ color: "var(--color-border-strong)" }}>·</span>
            <a
              href="https://meloschool.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-semibold no-underline hover:underline"
              style={{ color: "var(--color-accent)" }}
            >
              <span>meloschool.com</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Right: Platform Telemetry & Active Dossiers */}
        <div
          className="flex flex-col justify-between gap-4 rounded-[2px] p-5 lg:col-span-5"
          style={{
            backgroundColor: "var(--color-surface-muted)",
            border: "1px solid var(--color-border)",
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <div
              className="rounded-[2px] p-3"
              style={{
                backgroundColor: "var(--color-surface)",
                border: "1px solid var(--color-border)",
              }}
            >
              <div className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                {isBlue ? "Blue Side Receipts" : "Audited Outbursts"}
              </div>
              <div className="font-display text-3xl font-bold" style={{ color: "var(--color-accent)" }}>
                {(isBlue ? politeExhibits.length : platformTotals.auditedOutbursts).toLocaleString()}
              </div>
            </div>
            <div
              className="rounded-[2px] p-3"
              style={{
                backgroundColor: "var(--color-surface)",
                border: "1px solid var(--color-border)",
              }}
            >
              <div className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                {isBlue ? "Most Glazed Model" : "Most Cooked Model"}
              </div>
              <div className="truncate font-display text-lg font-bold leading-9">
                {topModel ? topModel.model : "—"}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
              <span style={{ color: "var(--color-ink-muted)" }}>LIVE USER DOSSIERS</span>
              <Link href="/upload" className="no-underline" style={{ color: "var(--color-accent)" }}>
                + Add Yours
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              {dossiers.slice(0, 4).map((d) => (
                <Link
                  key={d.username}
                  href={`/${d.username}`}
                  className="flex items-center justify-between gap-3 rounded-[2px] px-3 py-2 no-underline transition-colors hover:border-[var(--color-accent)]"
                  style={{
                    backgroundColor: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                  }}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar
                      username={d.username}
                      displayName={d.displayName}
                      avatarUrl={d.avatarUrl}
                      accentHex={d.accentHex}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="truncate font-mono text-xs font-bold" style={{ color: "var(--color-ink)" }}>
                        @{d.username}
                      </div>
                      <div className="truncate font-mono text-[10px]" style={{ color: "var(--color-ink-muted)" }}>
                        {d.topModel ? `Top victim: ${d.topModel}` : `${d.exhibitCount} exhibits`}
                      </div>
                    </div>
                  </div>
                  <span
                    className="shrink-0 rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold"
                    style={{
                      backgroundColor: "var(--color-accent-soft)",
                      color: "var(--color-accent)",
                    }}
                  >
                    {d.totalAngryEvents} HITS
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Desktop View Switcher + Search/Filter Bar */}
      <div className="mt-5 flex flex-col gap-3 sm:mt-6">
        <div className="hidden flex-wrap items-center justify-between gap-3 sm:flex">
          <div className="flex items-center gap-1.5">
            {(
              [
                ["feed", `${isBlue ? "Blue Feed" : "Global Feed"} (${sideExhibits.length})`],
                [
                  "shame",
                  `${isBlue ? "Hall of Glaze" : "Hall of Shame"} (${
                    sideExhibits.filter((e) => e.severity === "nuclear").length
                  })`,
                ],
                ["models", "Model Leaderboard"],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className="cursor-pointer rounded-[2px] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.07em]"
                style={{
                  backgroundColor: activeTab === tab ? "var(--color-accent)" : "var(--color-surface)",
                  color: activeTab === tab ? "var(--color-on-accent)" : "var(--color-ink)",
                  border: `1px solid ${activeTab === tab ? "var(--color-accent)" : "var(--color-border)"}`,
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab !== "models" && (
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                  style={{ color: "var(--color-ink-muted)" }}
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search quotes, @user, model…"
                  className="h-9 w-56 rounded-[2px] pl-8 pr-7 font-mono text-xs outline-none focus:border-[var(--color-accent)]"
                  style={{
                    backgroundColor: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-ink)",
                  }}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                    style={{ color: "var(--color-ink-muted)" }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="h-9 cursor-pointer rounded-[2px] px-2.5 font-mono text-[11px] uppercase outline-none"
                style={{
                  backgroundColor: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink)",
                }}
              >
                <option value="trending">Sort: Top Roasts</option>
                <option value="recent">Sort: Newest</option>
                <option value="voted">Sort: Most Voted</option>
                <option value="discussed">Sort: Most Replies</option>
              </select>
            </div>
          )}
        </div>

        {/* Filter pills row */}
        {activeTab === "feed" && (
          <div className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            {(isBlue
              ? ([
                  ["all", "All"],
                  ["nuclear", "On My Knees"],
                  ["direct_insult", "Down Bad"],
                  ["roast", "Pure Glaze"],
                  ["scolding", "Too Polite"],
                ] as const)
              : ([
                  ["all", "All"],
                  ["nuclear", "Nuclear"],
                  ["direct_insult", "Direct Insults"],
                  ["roast", "Roasts"],
                  ["scolding", "Scoldings"],
                ] as const)
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setSeverityFilter(val)}
                className="shrink-0 cursor-pointer rounded-[2px] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em]"
                style={{
                  backgroundColor:
                    severityFilter === val ? "var(--color-accent)" : "var(--color-surface)",
                  color:
                    severityFilter === val ? "var(--color-on-accent)" : "var(--color-ink-muted)",
                  border: `1px solid ${
                    severityFilter === val ? "var(--color-accent)" : "var(--color-border)"
                  }`,
                }}
              >
                {label}
              </button>
            ))}

            {modelFilter !== "all" && (
              <button
                type="button"
                onClick={() => setModelFilter("all")}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[2px] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase"
                style={{
                  backgroundColor: "var(--color-accent-soft)",
                  border: "1px solid var(--color-accent)",
                  color: "var(--color-accent)",
                }}
              >
                Model: {modelFilter} <X className="h-3 w-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* ================================================================
          MAIN PANEL: GLOBAL FEED OR MODEL LEADERBOARD
         ================================================================ */}
      {activeTab === "models" ? (
        <section className="mt-4 flex flex-col gap-3">
          <div
            className="overflow-hidden rounded-[2px]"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
            }}
          >
            <div
              className="flex items-center justify-between px-4 py-3 font-mono text-xs font-bold uppercase"
              style={{ borderBottom: "1px solid var(--color-border)", color: "var(--color-accent)" }}
            >
              <span>{isBlue ? "GLOBAL MOST-GLAZED AI MODELS" : "GLOBAL MOST-ROASTED AI MODELS"}</span>
              <span>{sideModelLeaderboard.length} MODELS</span>
            </div>

            <div className="divide-y" style={{ borderColor: "var(--color-border)" }}>
              {sideModelLeaderboard.map((row, idx) => (
                <button
                  key={row.model}
                  type="button"
                  onClick={() => {
                    setModelFilter(row.model);
                    setActiveTab("feed");
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--color-ground)]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="w-6 shrink-0 font-mono text-xs font-bold"
                      style={{ color: idx < 3 ? "var(--color-accent)" : "var(--color-ink-muted)" }}
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-display text-sm font-bold">{row.model}</div>
                      <div className="font-mono text-[10px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                        {row.provider} · {row.userCount} user{row.userCount === 1 ? "" : "s"}{" "}
                        {isBlue ? "glazed it" : "cooked it"}
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-xs">
                    {row.nuclearCount > 0 && (
                      <span
                        className="rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold"
                        style={{
                          backgroundColor: "var(--color-accent)",
                          color: "var(--color-on-accent)",
                        }}
                      >
                        {row.nuclearCount} {isBlue ? "ON MY KNEES" : "NUCLEAR"}
                      </span>
                    )}
                    <span className="font-bold">
                      {row.exhibitCount} {isBlue ? "receipts" : "roasts"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredExhibits.map((ex) => {
            const exPolarity: UiPolarity = isPoliteExhibit(ex) ? "polite" : "rage";
            const sev = getSeverityDisplay(ex.severity, exPolarity);
            const authorUser = ex.username || "john";
            const isOwner = Boolean(currentUser && currentUser.username === authorUser);
            const summary = summaries[ex.id];
            const myRx = myReactionsMap[ex.id] || [];
            const deservedCount = summary?.reactions.deserved || 0;
            const cookedCount = summary?.reactions.cooked || 0;
            const commentCount = summary?.commentCount || 0;
            const isExpanded = expandedCommentId === ex.id;

            return (
              <article
                key={ex.id}
                className="flex flex-col justify-between gap-3.5 rounded-[2px] p-4 sm:p-5"
                style={{
                  backgroundColor: "var(--color-surface)",
                  border:
                    ex.severity === "nuclear"
                      ? "1.5px solid var(--color-accent)"
                      : "1px solid var(--color-border)",
                }}
              >
                {/* Social Author Header */}
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={`/${authorUser}`}
                    className="flex min-w-0 items-center gap-2.5 no-underline"
                  >
                    <UserAvatar
                      username={authorUser}
                      displayName={ex.authorDisplayName}
                      avatarUrl={ex.authorAvatarUrl}
                      accentHex={ex.authorAccentHex}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="truncate font-mono text-xs font-bold hover:underline"
                          style={{ color: "var(--color-ink)" }}
                        >
                          @{authorUser}
                        </span>
                        <span className="font-mono text-[10px]" style={{ color: "var(--color-ink-muted)" }}>
                          {isBlue ? "to" : "vs."}
                        </span>
                        <span
                          className="truncate rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                          style={{
                            backgroundColor: "var(--color-surface-muted)",
                            color: "var(--color-ink)",
                          }}
                        >
                          {ex.model}
                        </span>
                      </div>
                      <div className="font-mono text-[10px]" style={{ color: "var(--color-ink-muted)" }}>
                        {ex.dateLabel} · {ex.source}
                      </div>
                    </div>
                  </Link>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {isOwner && (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditingExhibit(ex)}
                          aria-label="Edit exhibit"
                          title="Edit post"
                          className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[2px]"
                          style={{
                            backgroundColor: "var(--color-ground)",
                            border: "1px solid var(--color-border)",
                            color: "var(--color-ink-muted)",
                          }}
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void quickArchive(ex)}
                          aria-label="Archive exhibit"
                          title="Archive / hide post"
                          className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[2px]"
                          style={{
                            backgroundColor: "var(--color-ground)",
                            border: "1px solid var(--color-border)",
                            color: "var(--color-ink-muted)",
                          }}
                        >
                          <Archive className="h-3 w-3" />
                        </button>
                      </>
                    )}
                    <span
                      className="rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold uppercase"
                      style={{
                        backgroundColor: sev.solid
                          ? "var(--color-accent)"
                          : sev.accent
                          ? "var(--color-accent-soft)"
                          : "var(--color-ground)",
                        color: sev.solid
                          ? "var(--color-on-accent)"
                          : sev.accent
                          ? "var(--color-accent)"
                          : "var(--color-ink-muted)",
                        border: `1px solid ${
                          sev.solid || sev.accent ? "var(--color-accent)" : "var(--color-border)"
                        }`,
                      }}
                    >
                      {sev.label}
                    </span>
                  </div>
                </div>

                {/* Verbatim Quote */}
                <Link href={`/exhibit/${ex.id}`} className="no-underline">
                  <blockquote
                    className="font-display text-lg font-bold leading-snug tracking-[-0.015em] sm:text-xl"
                    style={{ color: "var(--color-ink)" }}
                  >
                    &ldquo;{ex.quote}&rdquo;
                  </blockquote>
                </Link>

                {/* Why they snapped */}
                <p
                  className="pl-3 font-mono text-[11px] leading-relaxed"
                  style={{
                    borderLeft: "2px solid var(--color-accent)",
                    color: "var(--color-ink-muted)",
                  }}
                >
                  {ex.whatHappened}
                </p>

                {/* 4-Slot Social Action Bar */}
                <div
                  className="grid grid-cols-4 gap-1.5 pt-2.5"
                  style={{ borderTop: "1px solid var(--color-border)" }}
                >
                  <button
                    type="button"
                    onClick={() => void quickReact(ex.id, "deserved")}
                    className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-[2px] font-mono text-[10px] font-semibold uppercase"
                    style={{
                      backgroundColor: myRx.includes("deserved")
                        ? "var(--color-accent)"
                        : "var(--color-ground)",
                      color: myRx.includes("deserved")
                        ? "var(--color-on-accent)"
                        : "var(--color-ink)",
                      border: `1px solid ${
                        myRx.includes("deserved") ? "var(--color-accent)" : "var(--color-border)"
                      }`,
                    }}
                  >
                    <span>{isBlue ? reactionLabels.deserved : "Deserved"}</span>
                    {deservedCount > 0 && <span>· {deservedCount}</span>}
                  </button>

                  <button
                    type="button"
                    onClick={() => void quickReact(ex.id, "cooked")}
                    className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-[2px] font-mono text-[10px] font-semibold uppercase"
                    style={{
                      backgroundColor: myRx.includes("cooked")
                        ? "var(--color-accent)"
                        : "var(--color-ground)",
                      color: myRx.includes("cooked")
                        ? "var(--color-on-accent)"
                        : "var(--color-ink)",
                      border: `1px solid ${
                        myRx.includes("cooked") ? "var(--color-accent)" : "var(--color-border)"
                      }`,
                    }}
                  >
                    <span>{isBlue ? reactionLabels.cooked : "Cooked"}</span>
                    {cookedCount > 0 && <span>· {cookedCount}</span>}
                  </button>

                  <button
                    type="button"
                    onClick={() => setExpandedCommentId(isExpanded ? null : ex.id)}
                    className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-[2px] font-mono text-[10px] font-semibold uppercase"
                    style={{
                      backgroundColor: isExpanded ? "var(--color-accent-soft)" : "var(--color-ground)",
                      color: isExpanded ? "var(--color-accent)" : "var(--color-ink)",
                      border: `1px solid ${
                        isExpanded ? "var(--color-accent)" : "var(--color-border)"
                      }`,
                    }}
                  >
                    <MessageSquare className="h-3 w-3" />
                    <span>{commentCount}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShareExhibit(ex)}
                    className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-[2px] font-mono text-[10px] font-semibold uppercase"
                    style={{
                      backgroundColor: "var(--color-ground)",
                      color: "var(--color-accent)",
                      border: "1px solid var(--color-accent)",
                    }}
                  >
                    <Share2 className="h-3 w-3" />
                    <span>PNG</span>
                  </button>
                </div>

                {isExpanded && (
                  <div className="pt-2">
                    <ExhibitSocialPanel
                      exhibitId={ex.id}
                      device={device}
                      currentUser={currentUser}
                      polarity={exPolarity}
                      compact
                      onSummaryChange={handleSummaryChange}
                    />
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      <SiteFooter />

      {/* Mobile Frosted Bottom Navigation Bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-4 border-t backdrop-blur-md sm:hidden"
        style={{
          backgroundColor: "color-mix(in srgb, var(--color-surface) 92%, transparent)",
          borderColor: "var(--color-border)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        <button
          type="button"
          onClick={() => {
            setActiveTab("feed");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex cursor-pointer flex-col items-center justify-center gap-0.5 py-2.5 font-mono text-[10px] font-semibold uppercase"
          style={{ color: activeTab === "feed" ? "var(--color-accent)" : "var(--color-ink-muted)" }}
        >
          <Flame className="h-4 w-4" />
          <span>Feed</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("models");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex cursor-pointer flex-col items-center justify-center gap-0.5 py-2.5 font-mono text-[10px] font-semibold uppercase"
          style={{
            color: activeTab === "models" ? "var(--color-accent)" : "var(--color-ink-muted)",
          }}
        >
          <Cpu className="h-4 w-4" />
          <span>Models</span>
        </button>

        <Link
          href="/upload"
          className="flex flex-col items-center justify-center gap-0.5 py-2.5 font-mono text-[10px] font-semibold uppercase no-underline"
          style={{ color: "var(--color-accent)" }}
        >
          <Plus className="h-4 w-4" />
          <span>Drop JSON</span>
        </Link>

        <Link
          href={currentUser ? `/${currentUser.username}` : "/login"}
          className="flex flex-col items-center justify-center gap-0.5 py-2.5 font-mono text-[10px] font-semibold uppercase no-underline"
          style={{ color: "var(--color-ink-muted)" }}
        >
          {currentUser ? <Trophy className="h-4 w-4" /> : <User className="h-4 w-4" />}
          <span>{currentUser ? `@${currentUser.username.slice(0, 7)}` : "Sign In"}</span>
        </Link>
      </nav>

      {shareExhibit && (
        <ShareModal
          exhibit={shareExhibit}
          onClose={() => setShareExhibit(null)}
          onShuffle={openRandomRoast}
        />
      )}

      {editingExhibit && (
        <OwnerExhibitModal
          exhibit={editingExhibit}
          onClose={() => setEditingExhibit(null)}
          onSaved={(updated) => {
            setExhibits((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
          }}
          onArchiveChanged={(updated) => {
            if ((updated as Exhibit & { archived?: boolean }).archived) {
              setExhibits((prev) => prev.filter((item) => item.id !== updated.id));
            } else {
              setExhibits((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
            }
          }}
        />
      )}
    </div>
  );
}
