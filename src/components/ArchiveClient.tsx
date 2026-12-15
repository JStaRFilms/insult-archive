"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Flame,
  HeartHandshake,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Share2,
  Shuffle,
  SlidersHorizontal,
  Trophy,
  X,
} from "lucide-react";
import type { ArchiveAnalytics, AuthSessionUser, Exhibit, PublicUser, Severity } from "@/data/types";
import {
  DeviceIdentity,
  getOrCreateBrowserDeviceIdentity,
} from "@/lib/device-tag";
import {
  getContextPrefix,
  getReactionLabels,
  getSeverityDisplay,
  isPoliteExhibit,
  type UiPolarity,
} from "@/lib/polarity-ui";
import type { ExhibitSocialSummary, ReactionKey } from "@/lib/social-store";
import { Barcode } from "./Barcode";
import { ExhibitSocialPanel } from "./ExhibitSocialPanel";
import { OwnerExhibitModal } from "./OwnerExhibitModal";
import { ShareModal } from "./ShareModal";
import { TelemetrySection } from "./TelemetrySection";
import { TopNav } from "./TopNav";
import { SiteFooter } from "./SiteFooter";
import { UserAvatar } from "./UserAvatar";
import { AvatarUploader } from "./AvatarUploader";

function friendlyComputer(c: Exhibit["computer"]): string {
  if (c === "JOHNSAX") return "Windows PC";
  if (c === "vmi3718003") return "Cloud PC";
  if (c === "MSI") return "MSI Laptop";
  return c || "Workstation";
}

export function ArchiveClient({
  exhibits: initialExhibits,
  archivedExhibits: initialArchivedExhibits = [],
  analytics,
  initialSummaries,
  persistenceMode: _persistenceMode,
  profile,
  currentUser,
}: {
  exhibits: Exhibit[];
  archivedExhibits?: Exhibit[];
  analytics: ArchiveAnalytics;
  initialSummaries: Record<string, ExhibitSocialSummary>;
  persistenceMode?: "neon-postgres" | "local-file" | "memory";
  profile?: PublicUser;
  currentUser?: AuthSessionUser | null;
}) {
  const [exhibits, setExhibits] = useState<Exhibit[]>(initialExhibits);
  const [archivedList, setArchivedList] = useState<Exhibit[]>(initialArchivedExhibits);
  const [polarity, setPolarity] = useState<UiPolarity>("rage");
  const isOwner = Boolean(currentUser && profile && currentUser.username === profile.username);
  const profileUsername = profile?.username || "john";
  const profileDisplayName = profile?.displayName || "JStar";
  const [liveAvatarUrl, setLiveAvatarUrl] = useState<string | null>(
    profile ? profile.avatarUrl : "/jstar-duotone.jpg"
  );
  const isBlue = polarity === "polite";
  const profileAvatar =
    isBlue && profileUsername === "john" && liveAvatarUrl === "/jstar-duotone.jpg"
      ? "/jstar-duotone-blue.jpg"
      : liveAvatarUrl;
  const profileAccent = isBlue ? "#1B4FD8" : profile?.accentHex || "#C22B24";
  const profileBio =
    profile?.bio ||
    "Every time I completely lost my patience and cooked an AI model. Scroll the receipts, vote if it was deserved, drop comments, and export shareable PNG cards.";
  const profileInitials = profileDisplayName.slice(0, 2).toUpperCase();
  const [device, setDevice] = useState<DeviceIdentity | null>(null);
  const [activeView, setActiveView] = useState<"feed" | "stats" | "shame" | "archived">("feed");
  const [summaries, setSummaries] = useState<Record<string, ExhibitSocialSummary>>(initialSummaries);
  const [myReactionsMap, setMyReactionsMap] = useState<Record<string, ReactionKey[]>>({});
  const [shareExhibit, setShareExhibit] = useState<Exhibit | null>(null);
  const [editingExhibit, setEditingExhibit] = useState<Exhibit | null>(null);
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
    setExhibits(initialExhibits);
  }, [initialExhibits]);

  useEffect(() => {
    setArchivedList(initialArchivedExhibits);
  }, [initialArchivedExhibits]);

  useEffect(() => {
    setDevice(getOrCreateBrowserDeviceIdentity());
    const params = new URLSearchParams(window.location.search);
    if (params.get("side") === "blue" || params.get("polarity") === "polite") {
      setPolarity("polite");
    }
    const hash = window.location.hash;
    if (hash === "#telemetry" || hash === "#vocabulary") {
      setActiveView("stats");
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document
            .getElementById(hash.slice(1))
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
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
  const sideExhibits = isBlue ? politeExhibits : rageExhibits;

  const sideByModel = useMemo(() => {
    if (!isBlue) return analytics.byModel;
    const map = new Map<string, { model: string; provider: string; angryCount: number; directInsultCount: number; totalMessages: number; signatureSin: string }>();
    for (const ex of politeExhibits) {
      const cur = map.get(ex.model) || {
        model: ex.model,
        provider: ex.provider,
        angryCount: 0,
        directInsultCount: 0,
        totalMessages: 0,
        signatureSin: ex.trigger,
      };
      cur.angryCount += 1;
      if (ex.severity === "nuclear" || ex.severity === "direct_insult") {
        cur.directInsultCount += 1;
      }
      map.set(ex.model, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.angryCount - a.angryCount);
  }, [isBlue, analytics.byModel, politeExhibits]);

  async function quickArchiveToggle(ex: Exhibit, nextArchived: boolean) {
    try {
      const res = await fetch(`/api/exhibit/${encodeURIComponent(ex.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived: nextArchived }),
      });
      const data = await res.json();
      if (!res.ok || !data.exhibit) return;
      const updated = data.exhibit as Exhibit;
      if (nextArchived) {
        setExhibits((prev) => prev.filter((item) => item.id !== ex.id));
        setArchivedList((prev) => [updated, ...prev.filter((item) => item.id !== ex.id)]);
      } else {
        setArchivedList((prev) => prev.filter((item) => item.id !== ex.id));
        setExhibits((prev) => [updated, ...prev.filter((item) => item.id !== ex.id)]);
      }
    } catch {
      // ignore
    }
  }

  // Refresh live counts + this device's active single-choice verdicts once device tag is ready
  useEffect(() => {
    let active = true;
    fetch("/api/social/summary", {
      headers: device ? { "x-device-id": device.deviceId } : {},
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.summaries) {
          setSummaries(data.summaries);
        }
        if (data.myReactionsByExhibit) {
          setMyReactionsMap(data.myReactionsByExhibit);
        }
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
        setMyReactionsMap((prev) => ({
          ...prev,
          [exhibitId]: myReactions,
        }));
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
        body: JSON.stringify({
          action: "react",
          reaction,
          deviceId: device.deviceId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        handleSummaryChange(exhibitId, data.reactions, data.comments.length);
        if (Array.isArray(data.myReactions)) {
          setMyReactionsMap((prev) => ({ ...prev, [exhibitId]: data.myReactions }));
        }
      }
    } catch {
      // ignore network error
    }
  }

  const allModels = useMemo(
    () => Array.from(new Set(sideExhibits.map((e) => e.model))),
    [sideExhibits]
  );

  const filteredExhibits = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = sideExhibits.filter((e) => {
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
      const weight = (s: Severity) =>
        s === "nuclear" ? 0 : s === "direct_insult" ? 1 : s === "roast" ? 2 : 3;
      return weight(a.severity) - weight(b.severity) || a.number - b.number;
    });
  }, [sideExhibits, query, severityFilter, modelFilter, computerFilter, triggerFilter, sortBy, summaries]);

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

  const switchView = useCallback(
    (nextView: "feed" | "stats" | "shame" | "archived", anchorId?: string) => {
      setActiveView(nextView);
      if (!anchorId) return;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (anchorId === "top") {
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
          }
          document.getElementById(anchorId)?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        });
      });
    },
    []
  );

  function jumpToFeedWithFilter(fn: () => void) {
    clearFilters();
    fn();
    switchView("feed", "main-panel");
  }

  function openRandomRoast() {
    const pool = filteredExhibits.length > 0 ? filteredExhibits : sideExhibits;
    const candidates =
      shareExhibit && pool.length > 1
        ? pool.filter((e) => e.id !== shareExhibit.id)
        : pool;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    if (picked) {
      setShareExhibit(picked);
    }
  }

  const peakHour = analytics.byHourWat.indexOf(Math.max(...analytics.byHourWat));
  const peakHour12 =
    peakHour === 0
      ? "12 AM"
      : peakHour < 12
      ? `${peakHour} AM`
      : peakHour === 12
      ? "12 PM"
      : `${peakHour - 12} PM`;
  const topModel = sideByModel[0];
  const reactionLabels = getReactionLabels(polarity);
  const { totalLiveComments, totalLiveVotes } = useMemo(() => {
    let comments = 0;
    let votes = 0;
    for (const ex of exhibits) {
      const s = summaries[ex.id];
      if (!s) continue;
      comments += s.commentCount;
      votes += Object.values(s.reactions).reduce((a, b) => a + b, 0);
    }
    return { totalLiveComments: comments, totalLiveVotes: votes };
  }, [exhibits, summaries]);

  return (
    <div className="relative mx-auto max-w-[1320px] px-4 pb-24 sm:px-8 sm:pb-16 sm:pt-4">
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
        currentUser={currentUser}
        onRandomRoast={openRandomRoast}
        onNavigateSection={switchView}
      />

      {/* Breadcrumb back to Global Social Feed */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 font-mono text-[11px]">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 uppercase tracking-[0.06em] no-underline hover:text-[var(--color-accent)]"
          style={{ color: "var(--color-ink-muted)" }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Global Feed</span>
        </Link>
        {isOwner && (
          <div className="flex flex-wrap items-center gap-2">
            <AvatarUploader
              hasAvatar={Boolean(profileAvatar)}
              compact
              onUploaded={(url) => setLiveAvatarUrl(url)}
            />
            <Link
              href="/upload"
              className="inline-flex items-center gap-1 rounded-[2px] px-2.5 py-1 text-[10px] font-semibold uppercase no-underline"
              style={{
                backgroundColor: "var(--color-accent-soft)",
                border: "1px solid var(--color-accent)",
                color: "var(--color-accent)",
              }}
            >
              <Plus className="h-3 w-3" />
              <span>Update My JSON</span>
            </Link>
          </div>
        )}
      </div>

      {/* ================================================================
          MOBILE APP PROFILE STRIP (< 640px): Compact so Exhibit #001 starts
          above the fold right away, like a real mobile social feed!
         ================================================================ */}
      <section
        className="-mx-4 px-4 pb-3.5 pt-3.5 sm:hidden"
        style={{
          backgroundColor: "var(--color-surface)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        {/* Mobile Red vs Blue Side Switcher */}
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
              clearFilters();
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
              clearFilters();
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

        <div className="flex items-center gap-3.5">
          {/* Profile Avatar / Duotone Portrait with hits count framed cleanly around it */}
          <div className="relative shrink-0">
            <UserAvatar
              username={profileUsername}
              displayName={profileDisplayName}
              avatarUrl={profileAvatar}
              accentHex={profileAccent}
              size="lg"
            />
            <div
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none tracking-[0.06em]"
              style={{
                backgroundColor: "var(--color-accent)",
                color: "var(--color-on-accent)",
              }}
            >
              {analytics.totals.totalAngryEvents} HITS
            </div>
          </div>

          {/* Right compact profile bio + numbers */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h1
                className="truncate font-display text-[19px] font-bold leading-tight tracking-[-0.02em]"
                style={{ color: "var(--color-ink)" }}
              >
                @{profileUsername}
              </h1>
              <span
                className="truncate font-mono text-[10px] uppercase"
                style={{ color: "var(--color-ink-muted)" }}
              >
                · {profileDisplayName}
              </span>
            </div>
            <p
              className="mt-1 line-clamp-2 text-[12px] leading-snug"
              style={{ color: "var(--color-ink-muted)" }}
            >
              {profileBio}
            </p>
            {profileUsername === "john" && (
              <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[10px]">
                <a
                  href="https://jstarstudios.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-semibold no-underline hover:underline"
                  style={{ color: "var(--color-accent)" }}
                >
                  <span>jstarstudios.com</span>
                  <ArrowUpRight className="h-3 w-3" />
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
            )}
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[10px] uppercase">
              <span>
                <strong style={{ color: "var(--color-accent)" }}>
                  {analytics.totals.directInsultCount}
                </strong>{" "}
                <span style={{ color: "var(--color-ink-muted)" }}>insults</span>
              </span>
              <span>
                <strong>{(analytics.totals.totalHumanMessages / 1000).toFixed(1)}k</strong>{" "}
                <span style={{ color: "var(--color-ink-muted)" }}>msgs</span>
              </span>
              <span>
                <strong>{totalLiveVotes + totalLiveComments}</strong>{" "}
                <span style={{ color: "var(--color-ink-muted)" }}>votes/replies</span>
              </span>
            </div>
          </div>
        </div>

        {/* Native-feeling segmented app tab bar right below profile */}
        <div
          className={`mt-4 grid gap-1 rounded-[3px] p-1 ${isOwner ? "grid-cols-4" : "grid-cols-3"}`}
          style={{
            backgroundColor: "var(--color-ground)",
            border: "1px solid var(--color-border)",
          }}
        >
          {(
            [
              ["feed", `Feed (${sideExhibits.length})`],
              ["shame", isBlue ? "Glaze" : "Shame"],
              ["stats", "Stats"],
              ...(isOwner ? ([["archived", `Hidden (${archivedList.length})`]] as const) : []),
            ] as ReadonlyArray<readonly ["feed" | "shame" | "stats" | "archived", string]>
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => switchView(tab)}
              className="cursor-pointer rounded-[2px] py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] transition-colors"
              style={{
                backgroundColor: activeView === tab ? "var(--color-accent)" : "transparent",
                color: activeView === tab ? "var(--color-on-accent)" : "var(--color-ink-muted)",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* ================================================================
          DESKTOP / TABLET HERO (>= 640px): Rinat-Seif Press-Pass with
          Red-and-Bone Duotone Portrait + 536 Frame & Hall of Shame Ledger
         ================================================================ */}
      <section
        className="hidden grid-cols-1 items-start gap-6 py-8 sm:grid lg:grid-cols-12"
        style={{ borderBottom: "1px solid var(--color-border)" }}
      >
        {/* Left: Press-Pass Dossier */}
        <div
          className="flex flex-col gap-5 rounded-[2px] p-6 lg:col-span-7"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1.5px solid var(--color-accent)",
          }}
        >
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
                  clearFilters();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em]"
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
                  clearFilters();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em]"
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
              className="font-mono text-[11px] uppercase tracking-[0.08em]"
              style={{ color: "var(--color-accent)" }}
            >
              {sideExhibits.length} {isBlue ? "BLUE RECEIPTS" : "EXHIBITS PUBLISHED"}
            </span>
          </div>

          <div className="grid grid-cols-[224px_1fr] gap-5">
            {/* Red & Bone Duotone Portrait Press-Pass Plate with 536 Framed Around It */}
            <div
              className="flex flex-col overflow-hidden"
              style={{
                backgroundColor: "var(--color-accent)",
                border: "1.5px solid var(--color-accent)",
                color: "var(--color-on-accent)",
              }}
            >
              {/* Top Dossier Frame Strip */}
              <div className="flex items-center justify-between px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em]">
                <span className="truncate">SUBJECT · @{profileUsername}</span>
                <span className="opacity-85">DOSSIER</span>
              </div>

              {/* Duotone Portrait or Monogram Plate */}
              <div
                className="relative flex aspect-square w-full items-center justify-center overflow-hidden"
                style={{ backgroundColor: profileAvatar ? "#2E0B0A" : "#1C1715" }}
              >
                {profileAvatar ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={profileAvatar}
                      alt={`@${profileUsername} — Dossier Portrait`}
                      className="h-full w-full object-cover object-top"
                    />
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-1 text-[#F5F0E8]">
                    <span className="font-display text-[72px] font-bold leading-none tracking-[-0.04em]">
                      {profileInitials}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] opacity-75">
                      @{profileUsername}
                    </span>
                  </div>
                )}
                {/* Crisp subtle corner registration ticks */}
                <span className="pointer-events-none absolute left-2 top-2 h-2.5 w-2.5 border-l border-t border-[#F5F0E8]/75" />
                <span className="pointer-events-none absolute right-2 top-2 h-2.5 w-2.5 border-r border-t border-[#F5F0E8]/75" />
                <span className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l border-[#F5F0E8]/75" />
                <span className="pointer-events-none absolute bottom-2 right-2 h-2.5 w-2.5 border-b border-r border-[#F5F0E8]/75" />
              </div>

              {/* Bottom Framed Count Bar */}
              <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                <div className="font-display text-[38px] font-bold leading-none tracking-[-0.04em]">
                  {isBlue ? politeExhibits.length : analytics.totals.totalAngryEvents}
                </div>
                <div className="text-right font-mono text-[9.5px] uppercase leading-tight tracking-[0.06em] opacity-95">
                  {isBlue ? (
                    <>
                      POLITE &amp; BEG LOGS
                      <br />
                      PURE GLAZE SIDE
                      <br />
                      {analytics.totals.totalHumanMessages.toLocaleString()} MSGS
                    </>
                  ) : (
                    <>
                      AUDITED OUTBURSTS
                      <br />
                      {analytics.totals.directInsultCount} DIRECT INSULTS
                      <br />
                      {analytics.totals.totalHumanMessages.toLocaleString()} MSGS
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Editorial Pitch + Plain-English Key Facts */}
            <div className="flex flex-col justify-between gap-4">
              <div>
                <h1
                  className="font-display text-[42px] font-bold leading-[1.02] tracking-[-0.03em]"
                  style={{ color: "var(--color-accent)" }}
                >
                  @{profileUsername}&apos;s Dossier.
                </h1>
                <p
                  className="mt-2.5 font-mono text-[13px] leading-relaxed"
                  style={{ color: "var(--color-ink)" }}
                >
                  {profileBio}
                </p>
                {profileUsername === "john" && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <a
                      href="https://jstarstudios.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-[2px] px-2.5 py-1 font-mono text-[11px] font-semibold no-underline transition-colors hover:border-[var(--color-accent)]"
                      style={{
                        backgroundColor: "var(--color-ground)",
                        border: "1px solid var(--color-border-strong)",
                        color: "var(--color-ink)",
                      }}
                    >
                      <span>jstarstudios.com</span>
                      <ArrowUpRight className="h-3 w-3" style={{ color: "var(--color-accent)" }} />
                    </a>
                    <a
                      href="https://meloschool.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-[2px] px-2.5 py-1 font-mono text-[11px] font-semibold no-underline transition-colors"
                      style={{
                        backgroundColor: "var(--color-accent-soft)",
                        border: "1px solid var(--color-accent)",
                        color: "var(--color-accent)",
                      }}
                    >
                      <span>meloschool.com</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>

              <div
                className="grid grid-cols-[96px_1fr] gap-y-1.5 pt-3 font-mono text-[11px] uppercase tracking-[0.04em]"
                style={{ borderTop: "1px solid var(--color-border)" }}
              >
                <span style={{ color: "var(--color-ink-muted)" }}>
                  {isBlue ? "MOST GLAZED" : "MOST COOKED"}
                </span>
                <span className="font-semibold" style={{ color: "var(--color-accent)" }}>
                  {topModel ? `${topModel.model} (${topModel.angryCount} TIMES)` : "—"}
                </span>
                <span style={{ color: "var(--color-ink-muted)" }}>PEAK RAGE</span>
                <span>AROUND {peakHour12} · ALSO LATE NIGHT</span>
                <span style={{ color: "var(--color-ink-muted)" }}>COMMUNITY</span>
                <span>
                  {totalLiveVotes} VOTES · {totalLiveComments} ANONYMOUS COMMENTS
                </span>
              </div>

              <Barcode seed="insult-dossier-2026" count={52} height={30} />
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
                onClick={() => switchView("feed", "main-panel")}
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
                {isBlue ? `Blue Feed (${sideExhibits.length})` : `Social Feed (${sideExhibits.length})`}
              </button>

              <button
                type="button"
                onClick={() => switchView("stats", "main-panel")}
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

              {isOwner && (
                <button
                  type="button"
                  onClick={() => switchView("archived", "main-panel")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em]"
                  style={{
                    backgroundColor:
                      activeView === "archived" ? "var(--color-accent)" : "transparent",
                    color:
                      activeView === "archived" ? "var(--color-on-accent)" : "var(--color-ink-muted)",
                    border: `1px solid ${
                      activeView === "archived" ? "var(--color-accent)" : "var(--color-border)"
                    }`,
                  }}
                >
                  <Archive className="h-3.5 w-3.5" />
                  Archived ({archivedList.length})
                </button>
              )}
            </div>

            <span
              className="font-mono text-[10px] uppercase"
              style={{ color: "var(--color-ink-muted)" }}
            >
              {device ? `YOUR TAG: ${device.tagCode} · NO LOGIN NEEDED` : "ANONYMOUS · NO LOGIN"}
            </span>
          </div>
        </div>

        {/* Right: Hall of Shame / Hall of Glaze Quick Leaderboard (Desktop) */}
        <div id="hall-of-shame" className="flex flex-col gap-3 lg:col-span-5">
          <div className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.08em]">
            <span style={{ color: "var(--color-accent)", fontWeight: 600 }}>
              {isBlue ? "HALL OF GLAZE · MOST PRAISED AI" : "HALL OF SHAME · MOST ROASTED AI"}
            </span>
            <span style={{ color: "var(--color-ink-muted)" }}>TAP TO FILTER</span>
          </div>

          <div style={{ borderTop: "1px solid var(--color-border)" }}>
            {sideByModel.slice(0, 6).map((m, idx) => (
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

      {/* ================================================================
          MAIN TAB PANEL: Clean view switch without scroll jumps
         ================================================================ */}
      <div id="main-panel" className="scroll-mt-16 sm:scroll-mt-4">
        {activeView === "archived" && isOwner ? (
          <section className="flex flex-col gap-4 pt-4 sm:pt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                  Archived Posts ({archivedList.length})
                </h2>
                <p className="font-mono text-[11px]" style={{ color: "var(--color-ink-muted)" }}>
                  Hidden from everyone else. Edit or restore any post back to your public dossier.
                </p>
              </div>
              <button
                type="button"
                onClick={() => switchView("feed", "main-panel")}
                className="cursor-pointer font-mono text-xs font-semibold uppercase underline"
                style={{ color: "var(--color-accent)" }}
              >
                ← Back to Public Feed
              </button>
            </div>

            {archivedList.length === 0 ? (
              <div
                className="rounded-[2px] p-8 text-center font-mono text-xs"
                style={{
                  backgroundColor: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink-muted)",
                }}
              >
                No archived posts yet. Tap the Archive button on any of your posts to hide it here.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {archivedList.map((ex) => (
                  <article
                    key={ex.id}
                    className="flex flex-col justify-between gap-3 rounded-[2px] p-4 sm:p-5"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      border: "1px dashed var(--color-border)",
                    }}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase">
                        <span style={{ color: "var(--color-ink-muted)" }}>
                          #{String(ex.number).padStart(3, "0")} · {ex.model} ·{" "}
                          {isPoliteExhibit(ex) ? "BLUE SIDE" : "RED SIDE"}
                        </span>
                        <span style={{ color: "var(--color-accent)" }}>HIDDEN</span>
                      </div>
                      <blockquote className="font-display text-lg font-bold leading-snug">
                        &ldquo;{ex.quote}&rdquo;
                      </blockquote>
                      <p className="font-mono text-xs" style={{ color: "var(--color-ink-muted)" }}>
                        {ex.whatHappened}
                      </p>
                    </div>
                    <div
                      className="flex items-center justify-end gap-2 pt-3"
                      style={{ borderTop: "1px solid var(--color-border)" }}
                    >
                      <button
                        type="button"
                        onClick={() => setEditingExhibit(ex)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[2px] px-3 font-mono text-[10px] font-semibold uppercase"
                        style={{
                          backgroundColor: "var(--color-ground)",
                          border: "1px solid var(--color-border)",
                          color: "var(--color-ink)",
                        }}
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void quickArchiveToggle(ex, false)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[2px] px-3 font-mono text-[10px] font-bold uppercase"
                        style={{
                          backgroundColor: "var(--color-accent)",
                          color: "var(--color-on-accent)",
                        }}
                      >
                        <ArchiveRestore className="h-3 w-3" /> Restore Public
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : activeView === "shame" ? (
          <section className="flex flex-col gap-4 pt-4 sm:pt-8">
            <div className="flex items-baseline justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                  {isBlue ? "Hall of Glaze" : "Hall of Shame"}
                </h2>
                <p className="font-mono text-[11px]" style={{ color: "var(--color-ink-muted)" }}>
                  Tap any AI model to jump straight to its receipts.
                </p>
              </div>
              <span
                className="font-mono text-[10px] uppercase"
                style={{ color: "var(--color-accent)" }}
              >
                {sideByModel.length} MODELS
              </span>
            </div>

            <div
              className="-mx-4 sm:mx-0 sm:rounded-[2px]"
              style={{
                backgroundColor: "var(--color-surface)",
                borderTop: "1px solid var(--color-border)",
              }}
            >
              {sideByModel.map((m, idx) => (
                <button
                  key={m.model}
                  type="button"
                  onClick={() => jumpToFeedWithFilter(() => setModelFilter(m.model))}
                  className="grid w-full cursor-pointer grid-cols-[44px_1fr_auto] items-center gap-3 px-4 py-3.5 text-left transition-colors active:bg-[var(--color-accent-soft)] sm:hover:bg-[var(--color-ground)]"
                  style={{ borderBottom: "1px solid var(--color-border)" }}
                >
                  <span
                    className="font-mono text-xs font-bold"
                    style={{ color: idx < 2 ? "var(--color-accent)" : "var(--color-ink-muted)" }}
                  >
                    #{String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-display text-[16px] font-bold">{m.model}</div>
                    <div
                      className="truncate font-mono text-[11px]"
                      style={{ color: "var(--color-ink-muted)" }}
                    >
                      {m.signatureSin}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-0.5">
                    <span
                      className="rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold uppercase"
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
                    <span
                      className="font-mono text-[10px]"
                      style={{ color: "var(--color-ink-muted)" }}
                    >
                      {m.directInsultCount} insults
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ) : activeView === "stats" ? (
          <div className="flex flex-col gap-4">
            <TelemetrySection
              analytics={analytics}
              onFilterByModel={(model) => jumpToFeedWithFilter(() => setModelFilter(model))}
              onFilterByComputer={(comp) => jumpToFeedWithFilter(() => setComputerFilter(comp))}
              onFilterByTrigger={(trig) => jumpToFeedWithFilter(() => setTriggerFilter(trig))}
              onFilterByTerm={(term) => jumpToFeedWithFilter(() => setQuery(term))}
            />
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => switchView("feed", "main-panel")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em]"
                style={{
                  backgroundColor: "var(--color-accent)",
                  color: "var(--color-on-accent)",
                }}
              >
                <Flame className="h-3.5 w-3.5" />
                Browse All {exhibits.length} Receipts
              </button>
            </div>
          </div>
        ) : (
          <section id="exhibits" className="flex flex-col gap-3 pt-3 sm:gap-5 sm:pt-8">
            {/* Feed Search & Filter Controls */}
            <div className="flex flex-col gap-2.5 sm:gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
                <div className="hidden items-center gap-2.5 sm:flex">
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

                <div className="flex w-full items-center gap-2 sm:w-auto">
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
                      className="w-full rounded-[3px] py-2 pl-8 pr-3 font-mono text-xs outline-none focus:border-[var(--color-accent)] sm:rounded-[2px]"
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
                    aria-label="Toggle filters"
                    className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[3px] px-3 font-mono text-[11px] font-semibold uppercase sm:rounded-[2px]"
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
              <div className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:gap-2 sm:px-0">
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
                    className="shrink-0 cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] sm:rounded-[2px] sm:py-1.5 sm:text-[11px]"
                    style={{
                      backgroundColor: sortBy === k ? "var(--color-ink)" : "var(--color-surface)",
                      color: sortBy === k ? "var(--color-surface)" : "var(--color-ink)",
                      border: `1px solid ${sortBy === k ? "var(--color-ink)" : "var(--color-border)"}`,
                    }}
                  >
                    {label}
                  </button>
                ))}

                <span
                  className="h-4 w-px shrink-0"
                  style={{ backgroundColor: "var(--color-border)" }}
                />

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
                ).map(([sev, label]) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverityFilter(sev)}
                    className="shrink-0 cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] sm:rounded-[2px] sm:py-1.5 sm:text-[11px]"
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
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase sm:rounded-[2px] sm:py-1.5 sm:text-[11px]"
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

            {/* Exhibit Social Feed: Edge-to-edge timeline on mobile, 2-col editorial grid on desktop */}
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
              <div className="-mx-4 flex flex-col divide-y sm:mx-0 sm:grid sm:grid-cols-1 sm:gap-5 sm:divide-y-0 lg:grid-cols-2" style={{ borderColor: "var(--color-border)" }}>
                {filteredExhibits.map((exhibit) => {
                  const exPolarity: UiPolarity = isPoliteExhibit(exhibit) ? "polite" : "rage";
                  const sev = getSeverityDisplay(exhibit.severity, exPolarity);
                  const exNo = String(exhibit.number).padStart(3, "0");
                  const summary = summaries[exhibit.id] || {
                    reactions: { deserved: 0, cooked: 0, models_fault: 0, too_harsh: 0 },
                    commentCount: 0,
                  };
                  const myReacts = myReactionsMap[exhibit.id] || [];
                  const deservedActive = myReacts.includes("deserved");
                  const cookedActive = myReacts.includes("cooked");
                  const isCommentsOpen = expandedCommentId === exhibit.id;

                  return (
                    <article
                      key={exhibit.id}
                      className={`flex flex-col justify-between gap-3.5 px-4 py-4 transition-colors sm:gap-4 sm:rounded-[2px] sm:p-6 ${
                        exhibit.severity === "nuclear"
                          ? "border-b-[1.5px] sm:border-[1.5px]"
                          : "border-b sm:border"
                      }`}
                      style={{
                        backgroundColor: "var(--color-surface)",
                        borderColor:
                          exhibit.severity === "nuclear"
                            ? "var(--color-accent)"
                            : "var(--color-border)",
                      }}
                    >
                      <div className="flex flex-col gap-3">
                        {/* Social Post Header */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            {/* Small Avatar on mobile social posts */}
                            <Link
                              href={`/exhibit/${exhibit.id}`}
                              className="shrink-0 sm:hidden"
                            >
                              <UserAvatar
                                username={profileUsername}
                                displayName={profileDisplayName}
                                avatarUrl={profileAvatar}
                                accentHex={profileAccent}
                                size="sm"
                              />
                            </Link>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <Link
                                  href={`/exhibit/${exhibit.id}`}
                                  className="rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] no-underline sm:px-2 sm:text-[11px]"
                                  style={{
                                    backgroundColor: "var(--color-ink)",
                                    color: "var(--color-surface)",
                                  }}
                                >
                                  #{exNo}
                                </Link>
                                <span
                                  className="rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase sm:px-2 sm:text-[11px]"
                                  style={{
                                    backgroundColor: "var(--color-surface-muted)",
                                    color: "var(--color-ink)",
                                  }}
                                >
                                  {exhibit.model}
                                </span>
                                <span
                                  className="rounded-[2px] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.05em] sm:px-2 sm:text-[10.5px]"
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
                              </div>
                              <div
                                className="mt-0.5 font-mono text-[10px]"
                                style={{ color: "var(--color-ink-muted)" }}
                              >
                                {exhibit.dateLabel} · {exhibit.timeWatLabel} · {friendlyComputer(exhibit.computer)}
                              </div>
                            </div>
                          </div>

                          {isOwner && (
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setEditingExhibit(exhibit)}
                                aria-label="Edit post"
                                title="Edit post"
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[2px]"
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
                                onClick={() => void quickArchiveToggle(exhibit, true)}
                                aria-label="Archive post"
                                title="Archive / hide post"
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[2px]"
                                style={{
                                  backgroundColor: "var(--color-ground)",
                                  border: "1px solid var(--color-border)",
                                  color: "var(--color-ink-muted)",
                                }}
                              >
                                <Archive className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Verbatim Quote */}
                        <Link href={`/exhibit/${exhibit.id}`} className="no-underline">
                          <blockquote
                            className="font-display text-[18px] font-bold leading-[1.32] tracking-[-0.015em] transition-colors hover:text-[var(--color-accent)] sm:text-[21px] sm:leading-snug"
                            style={{ color: "var(--color-ink)" }}
                          >
                            &ldquo;{exhibit.quote}&rdquo;
                          </blockquote>
                        </Link>

                        {/* Plain-English Context */}
                        <p
                          className="pl-3 text-[13px] leading-relaxed sm:font-mono"
                          style={{
                            borderLeft: "2px solid var(--color-accent)",
                            color: "var(--color-ink-muted)",
                          }}
                        >
                          <strong style={{ color: "var(--color-ink)" }}>
                            {getContextPrefix(exPolarity)}
                          </strong>{" "}
                          {exhibit.whatHappened}
                        </p>

                        {/* Subtle project/input metadata */}
                        <div
                          className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.05em]"
                          style={{ color: "var(--color-ink-muted)" }}
                        >
                          <span>{exhibit.projectArea}</span>
                          <span>·</span>
                          <span>{exhibit.inputStyle === "voice" ? "Voice Dictated" : "Typed"}</span>
                        </div>
                      </div>

                      {/* Social Action Footer (Clean 4-slot action bar on mobile, crisp row on desktop) */}
                      <div className="flex flex-col gap-3">
                        <div
                          className="grid grid-cols-4 gap-1.5 pt-2.5 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-2 sm:pt-3"
                          style={{ borderTop: "1px solid var(--color-border)" }}
                        >
                          <button
                            type="button"
                            onClick={() => quickReact(exhibit.id, "deserved")}
                            className="flex h-9 cursor-pointer items-center justify-center gap-1 rounded-[3px] px-1.5 font-mono text-[10px] font-semibold uppercase transition-colors hover:border-[var(--color-accent)] sm:h-auto sm:rounded-[2px] sm:px-2.5 sm:py-1.5 sm:text-[11px]"
                            style={{
                              backgroundColor: deservedActive
                                ? "var(--color-accent)"
                                : "var(--color-ground)",
                              border: `1px solid ${
                                deservedActive ? "var(--color-accent)" : "var(--color-border)"
                              }`,
                              color: deservedActive
                                ? "var(--color-on-accent)"
                                : "var(--color-ink)",
                            }}
                          >
                            <span>{isBlue ? reactionLabels.deserved : "Deserved"}</span>
                            <span className="opacity-80">{summary.reactions.deserved}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => quickReact(exhibit.id, "cooked")}
                            className="flex h-9 cursor-pointer items-center justify-center gap-1 rounded-[3px] px-1.5 font-mono text-[10px] font-semibold uppercase transition-colors hover:border-[var(--color-accent)] sm:h-auto sm:rounded-[2px] sm:px-2.5 sm:py-1.5 sm:text-[11px]"
                            style={{
                              backgroundColor: cookedActive
                                ? "var(--color-accent)"
                                : "var(--color-ground)",
                              border: `1px solid ${
                                cookedActive ? "var(--color-accent)" : "var(--color-border)"
                              }`,
                              color: cookedActive ? "var(--color-on-accent)" : "var(--color-ink)",
                            }}
                          >
                            <span>{isBlue ? reactionLabels.cooked : "Cooked"}</span>
                            <span className="opacity-80">{summary.reactions.cooked}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedCommentId(isCommentsOpen ? null : exhibit.id)
                            }
                            className="flex h-9 cursor-pointer items-center justify-center gap-1 rounded-[3px] px-1.5 font-mono text-[10px] font-semibold uppercase transition-colors sm:h-auto sm:rounded-[2px] sm:px-2.5 sm:py-1.5 sm:text-[11px]"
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
                              <ChevronUp className="hidden h-3 w-3 sm:inline" />
                            ) : (
                              <ChevronDown className="hidden h-3 w-3 sm:inline" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setShareExhibit(exhibit)}
                            className="flex h-9 cursor-pointer items-center justify-center gap-1 rounded-[3px] px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] transition-colors hover:bg-[var(--color-accent)] hover:text-[var(--color-on-accent)] sm:ml-auto sm:h-auto sm:rounded-[2px] sm:px-3 sm:py-1.5 sm:text-[11px]"
                            style={{
                              backgroundColor: "transparent",
                              border: "1px solid var(--color-accent)",
                              color: "var(--color-accent)",
                            }}
                          >
                            <Share2 className="h-3 w-3" />
                            <span>PNG</span>
                          </button>
                        </div>

                        {/* Inline Expandable Anonymous Comments */}
                        {isCommentsOpen && (
                          <div className="pt-1">
                            <ExhibitSocialPanel
                              exhibitId={exhibit.id}
                              device={device}
                              currentUser={currentUser}
                              polarity={exPolarity}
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

            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => switchView("stats", "main-panel")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em]"
                style={{
                  backgroundColor: "var(--color-surface)",
                  color: "var(--color-accent)",
                  border: "1px solid var(--color-accent)",
                }}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                View Full Stats &amp; Patterns
              </button>
            </div>
          </section>
        )}
      </div>

      <SiteFooter />

      {/* Native-Style Frosted Mobile Bottom Tab Bar (4 tabs) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
        style={{
          backgroundColor: "color-mix(in srgb, var(--color-surface) 92%, transparent)",
          borderTop: "1.5px solid var(--color-accent)",
        }}
      >
        <button
          type="button"
          onClick={() => switchView("feed", "top")}
          className="flex cursor-pointer flex-col items-center justify-center gap-0.5 py-2.5 font-mono text-[10px] font-semibold uppercase"
          style={{
            color: activeView === "feed" ? "var(--color-accent)" : "var(--color-ink-muted)",
          }}
        >
          <Flame className="h-[18px] w-[18px]" />
          Feed
        </button>

        <button
          type="button"
          onClick={() => switchView("shame", "main-panel")}
          className="flex cursor-pointer flex-col items-center justify-center gap-0.5 py-2.5 font-mono text-[10px] font-semibold uppercase"
          style={{
            color: activeView === "shame" ? "var(--color-accent)" : "var(--color-ink-muted)",
          }}
        >
          <Trophy className="h-[18px] w-[18px]" />
          Shame
        </button>

        <button
          type="button"
          onClick={() => switchView("stats", "main-panel")}
          className="flex cursor-pointer flex-col items-center justify-center gap-0.5 py-2.5 font-mono text-[10px] font-semibold uppercase"
          style={{
            color: activeView === "stats" ? "var(--color-accent)" : "var(--color-ink-muted)",
          }}
        >
          <BarChart3 className="h-[18px] w-[18px]" />
          Stats
        </button>

        <button
          type="button"
          onClick={openRandomRoast}
          className="flex cursor-pointer flex-col items-center justify-center gap-0.5 py-2.5 font-mono text-[10px] font-semibold uppercase"
          style={{ color: "var(--color-ink-muted)" }}
        >
          <Shuffle className="h-[18px] w-[18px]" />
          Random
        </button>
      </nav>

      {/* PNG Receipt Share Studio Modal */}
      {shareExhibit && (
        <ShareModal
          exhibit={shareExhibit}
          onClose={() => setShareExhibit(null)}
          onShuffle={openRandomRoast}
        />
      )}

      {/* Owner Edit & Archive Modal */}
      {editingExhibit && (
        <OwnerExhibitModal
          exhibit={editingExhibit}
          onClose={() => setEditingExhibit(null)}
          onSaved={(updated) => {
            if ((updated as Exhibit & { archived?: boolean }).archived) {
              setArchivedList((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
            } else {
              setExhibits((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
            }
          }}
          onArchiveChanged={(updated) => {
            if ((updated as Exhibit & { archived?: boolean }).archived) {
              setExhibits((prev) => prev.filter((item) => item.id !== updated.id));
              setArchivedList((prev) => [updated, ...prev.filter((item) => item.id !== updated.id)]);
            } else {
              setArchivedList((prev) => prev.filter((item) => item.id !== updated.id));
              setExhibits((prev) => [updated, ...prev.filter((item) => item.id !== updated.id)]);
            }
          }}
        />
      )}
    </div>
  );
}
