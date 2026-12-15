"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, Download, ExternalLink, Loader2, Share2, Shuffle, X } from "lucide-react";
import type { Exhibit } from "@/data/types";

export function ShareModal({
  exhibit,
  onClose,
  onShuffle,
}: {
  exhibit: Exhibit;
  onClose: () => void;
  onShuffle?: () => void;
}) {
  const [format, setFormat] = useState<"landscape" | "story">("landscape");
  const [copied, setCopied] = useState(false);
  const [sharingNative, setSharingNative] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const isPolite = (exhibit as Exhibit & { polarity?: string }).polarity === "polite";
  const cardAccent = isPolite ? "#1B4FD8" : "#C22B24";
  const cardBg = isPolite ? "#F1F4FA" : "#F3F0EA";
  const cardOuter = isPolite ? "#E4E9F2" : "#E8E4DC";
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://insult.jstarstudios.com";
  const exhibitUrl = `${origin}/exhibit/${exhibit.id}`;
  const previewSrc = `/api/share/${exhibit.id}?format=${format}`;
  const downloadSrc = `/api/share/${exhibit.id}?format=${format}&download=1`;
  const exhibitNo = String(exhibit.number).padStart(3, "0");

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && "share" in navigator);
  }, []);

  useEffect(() => {
    setImgLoaded(false);
  }, [previewSrc]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(exhibitUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  }

  async function handleNativeShare() {
    if (typeof navigator === "undefined" || !navigator.share) return;
    setSharingNative(true);
    try {
      const res = await fetch(previewSrc);
      const blob = await res.blob();
      const file = new File([blob], `insult-exhibit-${exhibitNo}-${format}.png`, {
        type: "image/png",
      });
      const shareData: ShareData = {
        title: `Exhibit #${exhibitNo} · ${exhibit.model} got cooked`,
        text: `“${exhibit.quote.slice(0, 180)}” — ${exhibit.model}`,
        url: exhibitUrl,
      };
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        shareData.files = [file];
      }
      await navigator.share(shareData);
    } catch {
      // user cancelled
    } finally {
      setSharingNative(false);
    }
  }

  const xIntent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `Exhibit #${exhibitNo} (${exhibit.model}): “${exhibit.quote.slice(0, 175)}”\n\nVote & comment anonymously:`
  )}&url=${encodeURIComponent(exhibitUrl)}`;

  const waIntent = `https://wa.me/?text=${encodeURIComponent(
    `Exhibit #${exhibitNo} (${exhibit.model} got cooked): “${exhibit.quote.slice(0, 200)}” — ${exhibitUrl}`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      style={{ backgroundColor: "rgba(20, 17, 16, 0.74)" }}
      onClick={onClose}
    >
      <div
        className="no-scrollbar relative flex max-h-[92dvh] w-full max-w-xl flex-col gap-3.5 overflow-y-auto rounded-t-[10px] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:gap-4 sm:rounded-[2px] sm:p-6"
        style={{
          backgroundColor: "var(--color-surface)",
          border: "1.5px solid var(--color-accent)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean single-line header */}
        <div
          className="flex shrink-0 items-center justify-between gap-2 pb-2.5"
          style={{ borderBottom: "1px solid var(--color-border)" }}
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="shrink-0 whitespace-nowrap rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] sm:text-[11px]"
              style={{
                backgroundColor: "var(--color-accent)",
                color: "var(--color-on-accent)",
              }}
            >
              SHARE PNG
            </span>
            <span
              className="truncate font-mono text-xs font-semibold uppercase"
              style={{ color: "var(--color-ink-muted)" }}
            >
              #{exhibitNo} · {exhibit.model}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {onShuffle && (
              <button
                type="button"
                onClick={onShuffle}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] sm:text-[11px]"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink)",
                }}
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Next</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close share sheet"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px]"
              style={{
                border: "1px solid var(--color-border)",
                color: "var(--color-ink)",
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Compact 1-line segmented aspect ratio switcher */}
        <div
          className="grid shrink-0 grid-cols-2 gap-1 rounded-[3px] p-1"
          style={{
            backgroundColor: "var(--color-ground)",
            border: "1px solid var(--color-border)",
          }}
        >
          <button
            type="button"
            onClick={() => setFormat("landscape")}
            className="cursor-pointer rounded-[2px] py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] sm:text-[11px]"
            style={{
              backgroundColor: format === "landscape" ? "var(--color-accent)" : "transparent",
              color: format === "landscape" ? "var(--color-on-accent)" : "var(--color-ink-muted)",
            }}
          >
            Post Card (Auto Height)
          </button>
          <button
            type="button"
            onClick={() => setFormat("story")}
            className="cursor-pointer rounded-[2px] py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] sm:text-[11px]"
            style={{
              backgroundColor: format === "story" ? "var(--color-accent)" : "transparent",
              color: format === "story" ? "var(--color-on-accent)" : "var(--color-ink-muted)",
            }}
          >
            Story / Status (Tall)
          </button>
        </div>

        {/* Unclipped PNG Preview (shrink-0 prevents flexbox from crushing the image!) */}
        <div
          className="flex shrink-0 items-center justify-center rounded-[2px] p-2 sm:p-3"
          style={{
            backgroundColor: "var(--color-surface-muted)",
            border: "1px solid var(--color-border)",
          }}
        >
          <div
            className={
              imgLoaded
                ? format === "story"
                  ? "relative w-full max-w-[290px] overflow-hidden sm:max-w-[330px]"
                  : "relative w-full overflow-hidden"
                : format === "story"
                ? "relative aspect-[4/5] w-full max-w-[260px] overflow-hidden sm:max-w-[300px]"
                : "relative aspect-[1200/630] w-full overflow-hidden"
            }
            style={{ backgroundColor: cardOuter }}
          >
            {!imgLoaded && (
              <div
                className="absolute inset-0 flex flex-col justify-between p-3.5 sm:p-5"
                style={{
                  backgroundColor: cardBg,
                  border: `2px solid ${cardAccent}`,
                  color: "#1C1715",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.08em] sm:text-[10px]"
                    style={{ backgroundColor: cardAccent, color: "#FAF6F0" }}
                  >
                    EXHIBIT #{exhibitNo}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 font-mono text-[9px] uppercase sm:text-[10px]"
                    style={{ color: "#6D5C54" }}
                  >
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Rendering PNG…
                  </span>
                </div>
                <p className="line-clamp-3 font-display text-xs font-bold leading-snug sm:text-base">
                  &ldquo;{exhibit.quote}&rdquo;
                </p>
                <div
                  className="flex items-center justify-between font-mono text-[9px] uppercase sm:text-[10px]"
                  style={{ color: cardAccent }}
                >
                  <span>{exhibit.model}</span>
                  <span>{exhibit.dateLabel}</span>
                </div>
              </div>
            )}

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={previewSrc}
              src={previewSrc}
              alt={`Rendered PNG share card for Exhibit ${exhibitNo}`}
              onLoad={() => setImgLoaded(true)}
              className={`block w-full object-contain transition-opacity duration-200 ${
                imgLoaded
                  ? format === "story"
                    ? "max-h-[420px] h-auto opacity-100"
                    : "max-h-[380px] h-auto opacity-100"
                  : "h-full opacity-0"
              }`}
            />
          </div>
        </div>

        {/* Clean 2-Column Action Grid (compact on mobile, no stacked button wall) */}
        <div className="grid shrink-0 grid-cols-2 gap-2">
          <a
            href={downloadSrc}
            download={`insult-exhibit-${exhibitNo}-${format}.png`}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[2px] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] no-underline"
            style={{
              backgroundColor: "var(--color-accent)",
              color: "var(--color-on-accent)",
              border: "1px solid var(--color-accent)",
            }}
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span>Download PNG</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.06em]"
            style={{
              backgroundColor: "transparent",
              color: "var(--color-accent)",
              border: "1px solid var(--color-accent)",
            }}
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Copy className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{copied ? "Copied!" : "Copy Link"}</span>
          </button>

          <a
            href={xIntent}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[2px] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] no-underline"
            style={{
              backgroundColor: "var(--color-ground)",
              color: "var(--color-ink)",
              border: "1px solid var(--color-border)",
            }}
          >
            <ExternalLink className="h-3 w-3 shrink-0" />
            <span>Post to X</span>
          </a>

          <a
            href={waIntent}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[2px] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] no-underline"
            style={{
              backgroundColor: "var(--color-ground)",
              color: "var(--color-ink)",
              border: "1px solid var(--color-border)",
            }}
          >
            <ExternalLink className="h-3 w-3 shrink-0" />
            <span>WhatsApp</span>
          </a>
        </div>

        {canNativeShare && (
          <button
            type="button"
            disabled={sharingNative}
            onClick={handleNativeShare}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.06em]"
            style={{
              backgroundColor: "var(--color-surface-muted)",
              color: "var(--color-ink)",
              border: "1px solid var(--color-border)",
            }}
          >
            <Share2 className="h-3.5 w-3.5 shrink-0" />
            <span>{sharingNative ? "Preparing…" : "Share PNG Directly"}</span>
          </button>
        )}

        <div
          className="shrink-0 truncate text-center font-mono text-[10px]"
          style={{ color: "var(--color-ink-muted)" }}
        >
          {exhibitUrl.replace(/^https?:\/\//, "")}
        </div>
      </div>
    </div>
  );
}
