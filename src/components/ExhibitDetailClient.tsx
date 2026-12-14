"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, Download, ExternalLink, Loader2, Share2 } from "lucide-react";
import type { AuthSessionUser, Exhibit } from "@/data/types";
import { DeviceIdentity, getOrCreateBrowserDeviceIdentity } from "@/lib/device-tag";
import { ExhibitSocialPanel } from "./ExhibitSocialPanel";
import { SiteFooter } from "./SiteFooter";
import { TopNav } from "./TopNav";
import { UserAvatar } from "./UserAvatar";

export function ExhibitDetailClient({
  exhibit,
  domain,
  nextExhibit,
  prevExhibit,
  currentUser,
}: {
  exhibit: Exhibit;
  domain: string;
  nextExhibit: Exhibit | null;
  prevExhibit: Exhibit | null;
  currentUser?: AuthSessionUser | null;
}) {
  const authorUsername = exhibit.username || "john";
  const [device, setDevice] = useState<DeviceIdentity | null>(null);
  const [format, setFormat] = useState<"landscape" | "story">("landscape");
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    setDevice(getOrCreateBrowserDeviceIdentity());
    setCanNativeShare(typeof navigator !== "undefined" && "share" in navigator);
  }, []);

  const exNo = String(exhibit.number).padStart(3, "0");
  const origin =
    typeof window !== "undefined" ? window.location.origin : `https://${domain}`;
  const permalink = `${origin}/exhibit/${exhibit.id}`;
  const previewSrc = `/api/share/${exhibit.id}?format=${format}`;
  const downloadSrc = `/api/share/${exhibit.id}?format=${format}&download=1`;

  useEffect(() => {
    setImgLoaded(false);
  }, [previewSrc]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(permalink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  async function nativeShare() {
    if (typeof navigator === "undefined" || !navigator.share) return;
    try {
      const res = await fetch(previewSrc);
      const blob = await res.blob();
      const file = new File([blob], `insult-exhibit-${exNo}-${format}.png`, {
        type: "image/png",
      });
      const data: ShareData = {
        title: `Exhibit № ${exNo} · ${exhibit.model}`,
        text: `“${exhibit.quote.slice(0, 180)}”`,
        url: permalink,
      };
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        data.files = [file];
      }
      await navigator.share(data);
    } catch {
      // cancelled
    }
  }

  const xIntent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `Exhibit № ${exhibitNoLabel(exhibit.number)} (${exhibit.model}): “${exhibit.quote.slice(
      0,
      170
    )}”\n\nVote & comment anonymously:`
  )}&url=${encodeURIComponent(permalink)}`;

  const waIntent = `https://wa.me/?text=${encodeURIComponent(
    `Exhibit № ${exNo} (${exhibit.model}): “${exhibit.quote.slice(0, 200)}” — ${permalink}`
  )}`;

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-16 sm:px-8 sm:pt-4">
      <TopNav domain={domain} device={device} currentUser={currentUser} />

      <div className="mx-auto max-w-[1220px]">
      <div className="flex flex-wrap items-center justify-between gap-2 py-5 font-mono text-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 uppercase tracking-[0.06em] no-underline transition-colors hover:text-[var(--color-accent)]"
            style={{ color: "var(--color-ink-muted)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Global Feed
          </Link>
          <span style={{ color: "var(--color-border-strong)" }}>/</span>
          <Link
            href={`/${authorUsername}`}
            className="inline-flex items-center gap-1.5 font-semibold no-underline hover:underline"
            style={{ color: "var(--color-accent)" }}
          >
            <UserAvatar
              username={authorUsername}
              displayName={exhibit.authorDisplayName}
              avatarUrl={exhibit.authorAvatarUrl}
              accentHex={exhibit.authorAccentHex}
              size="xs"
            />
            <span>@{authorUsername}</span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {prevExhibit && (
            <Link
              href={`/exhibit/${prevExhibit.id}`}
              className="uppercase no-underline hover:text-[var(--color-accent)]"
              style={{ color: "var(--color-ink-muted)" }}
            >
              ← Prev
            </Link>
          )}
          {nextExhibit && (
            <Link
              href={`/exhibit/${nextExhibit.id}`}
              className="uppercase no-underline hover:text-[var(--color-accent)]"
              style={{ color: "var(--color-ink-muted)" }}
            >
              Next →
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
        {/* Left: Full Exhibit + Jury Thread */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <article
            className="flex flex-col gap-5 rounded-[2px] p-5 sm:p-7"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1.5px solid var(--color-accent)",
            }}
          >
            <div
              className="flex flex-wrap items-center justify-between gap-2 pb-3"
              style={{ borderBottom: "1px solid var(--color-border)" }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-[2px] px-2.5 py-0.5 font-mono text-xs font-semibold uppercase"
                  style={{
                    backgroundColor: "var(--color-accent)",
                    color: "var(--color-on-accent)",
                  }}
                >
                  EXHIBIT № {exNo}
                </span>
                <span
                  className="rounded-[2px] px-2.5 py-0.5 font-mono text-xs font-semibold uppercase"
                  style={{
                    backgroundColor: "var(--color-surface-muted)",
                    color: "var(--color-ink)",
                  }}
                >
                  {exhibit.model}
                </span>
              </div>
              <span className="font-mono text-xs" style={{ color: "var(--color-ink-muted)" }}>
                {exhibit.dateLabel} · {exhibit.timeWatLabel}
              </span>
            </div>

            <blockquote className="font-display text-2xl font-bold leading-snug tracking-[-0.02em] sm:text-[28px]">
              &ldquo;{exhibit.quote}&rdquo;
            </blockquote>

            <p
              className="pl-4 font-mono text-xs leading-relaxed sm:text-sm"
              style={{
                borderLeft: "2.5px solid var(--color-accent)",
                color: "var(--color-ink-muted)",
              }}
            >
              <strong style={{ color: "var(--color-ink)" }}>Why I snapped:</strong>{" "}
              {exhibit.whatHappened}
            </p>

            <div className="flex flex-wrap gap-2">
              {exhibit.terms.map((t) => (
                <span
                  key={t}
                  className="rounded-[2px] px-2 py-0.5 font-mono text-[11px] uppercase"
                  style={{
                    backgroundColor: "var(--color-accent-soft)",
                    color: "var(--color-accent)",
                    border: "1px solid var(--color-accent)",
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
          </article>

          <ExhibitSocialPanel exhibitId={exhibit.id} device={device} currentUser={currentUser} />
        </div>

        {/* Right: Shareable PNG Receipt Studio */}
        <aside
          className="flex flex-col gap-4 rounded-[2px] p-5 lg:sticky lg:top-6 lg:col-span-5"
          style={{
            backgroundColor: "var(--color-surface-muted)",
            border: "1px solid var(--color-border)",
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="font-mono text-xs font-semibold uppercase tracking-[0.08em]"
              style={{ color: "var(--color-accent)" }}
            >
              SHAREABLE PNG CARD
            </span>
            <div className="flex gap-1">
              {(
                [
                  ["landscape", "POST CARD"],
                  ["story", "STORY"],
                ] as const
              ).map(([fmt, label]) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className="cursor-pointer rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase"
                  style={{
                    backgroundColor:
                      format === fmt ? "var(--color-accent)" : "var(--color-surface)",
                    color: format === fmt ? "var(--color-on-accent)" : "var(--color-ink)",
                    border: `1px solid ${
                      format === fmt ? "var(--color-accent)" : "var(--color-border)"
                    }`,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div
            className="flex items-center justify-center overflow-hidden rounded-[2px] p-2"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
            }}
          >
            <div
              className={
                imgLoaded
                  ? format === "story"
                    ? "relative w-full max-w-[340px] overflow-hidden"
                    : "relative w-full overflow-hidden"
                  : format === "story"
                  ? "relative aspect-[4/5] w-full max-w-[304px] overflow-hidden"
                  : "relative aspect-[1200/630] w-full overflow-hidden"
              }
              style={{ backgroundColor: "#E8E4DC" }}
            >
              {!imgLoaded && (
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 font-mono text-[11px] uppercase"
                  style={{
                    backgroundColor: "#F3F0EA",
                    border: "1.5px solid #C22B24",
                    color: "#6D5C54",
                  }}
                >
                  <Loader2 className="h-4 w-4 animate-spin" style={{ color: "#C22B24" }} />
                  <span>Preparing PNG…</span>
                </div>
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={previewSrc}
                src={previewSrc}
                alt={`Shareable PNG card for Exhibit ${exNo}`}
                onLoad={() => setImgLoaded(true)}
                className={`block w-full object-contain transition-opacity duration-200 ${
                  imgLoaded
                    ? format === "story"
                      ? "max-h-[540px] h-auto opacity-100"
                      : "max-h-[460px] h-auto opacity-100"
                    : "h-full opacity-0"
                }`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={downloadSrc}
              download={`insult-exhibit-${exNo}-${format}.png`}
              className="inline-flex items-center justify-center gap-1.5 rounded-[2px] px-3 py-2.5 font-mono text-[11px] font-semibold uppercase no-underline"
              style={{
                backgroundColor: "var(--color-accent)",
                color: "var(--color-on-accent)",
              }}
            >
              <Download className="h-3.5 w-3.5" /> Download PNG
            </a>

            <button
              type="button"
              onClick={copyLink}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] px-3 py-2.5 font-mono text-[11px] font-semibold uppercase"
              style={{
                border: "1px solid var(--color-accent)",
                color: "var(--color-accent)",
              }}
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied!" : "Copy Link"}
            </button>

            <a
              href={xIntent}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-[2px] px-3 py-2 font-mono text-[11px] font-semibold uppercase no-underline"
              style={{
                backgroundColor: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink)",
              }}
            >
              <ExternalLink className="h-3 w-3" /> Post to X
            </a>

            <a
              href={waIntent}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-[2px] px-3 py-2 font-mono text-[11px] font-semibold uppercase no-underline"
              style={{
                backgroundColor: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink)",
              }}
            >
              <ExternalLink className="h-3 w-3" /> WhatsApp
            </a>
          </div>

          {canNativeShare && (
            <button
              type="button"
              onClick={nativeShare}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[2px] px-3 py-2 font-mono text-[11px] font-semibold uppercase"
              style={{
                backgroundColor: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink)",
              }}
            >
              <Share2 className="h-3.5 w-3.5" /> Native Share (Image + Link)
            </button>
          )}
        </aside>
      </div>

      </div>

      <SiteFooter />
    </div>
  );
}

function exhibitNoLabel(n: number): string {
  return String(n).padStart(3, "0");
}
