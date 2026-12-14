"use client";

import React, { useState } from "react";
import { Check, Copy, Download, ExternalLink, Share2, X } from "lucide-react";
import type { Exhibit } from "@/data/types";

export function ShareModal({
  exhibit,
  onClose,
}: {
  exhibit: Exhibit;
  onClose: () => void;
}) {
  const [format, setFormat] = useState<"landscape" | "story">("landscape");
  const [copied, setCopied] = useState(false);
  const [sharingNative, setSharingNative] = useState(false);

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://insult.chesterstudios.com";
  const exhibitUrl = `${origin}/exhibit/${exhibit.id}`;
  const previewSrc = `/api/share/${exhibit.id}?format=${format}`;
  const downloadSrc = `/api/share/${exhibit.id}?format=${format}&download=1`;
  const exhibitNo = String(exhibit.number).padStart(3, "0");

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
        title: `Exhibit № ${exhibitNo} · ${exhibit.model} got cooked`,
        text: `“${exhibit.quote.slice(0, 180)}” — ${exhibit.model} (${exhibit.timeWatLabel})`,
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
    `Exhibit № ${exhibitNo} (${exhibit.model}): “${exhibit.quote.slice(0, 175)}”\n\nVote & comment anonymously:`
  )}&url=${encodeURIComponent(exhibitUrl)}`;

  const waIntent = `https://wa.me/?text=${encodeURIComponent(
    `Exhibit № ${exhibitNo} (${exhibit.model} got cooked): “${exhibit.quote.slice(0, 200)}” — ${exhibitUrl}`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(20, 17, 16, 0.72)" }}
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col gap-4 overflow-y-auto rounded-[2px] p-5 sm:p-6"
        style={{
          backgroundColor: "var(--color-surface)",
          border: "1.5px solid var(--color-accent)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 pb-3"
          style={{ borderBottom: "1px solid var(--color-border)" }}
        >
          <div className="flex items-center gap-2">
            <span
              className="rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em]"
              style={{
                backgroundColor: "var(--color-accent)",
                color: "var(--color-on-accent)",
              }}
            >
              PNG RECEIPT STUDIO
            </span>
            <span
              className="font-mono text-xs uppercase"
              style={{ color: "var(--color-ink-muted)" }}
            >
              EXHIBIT № {exhibitNo}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share studio"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px]"
            style={{
              border: "1px solid var(--color-border)",
              color: "var(--color-ink)",
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Aspect ratio selector */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFormat("landscape")}
              className="cursor-pointer rounded-[2px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em]"
              style={{
                backgroundColor:
                  format === "landscape" ? "var(--color-accent)" : "var(--color-ground)",
                color:
                  format === "landscape" ? "var(--color-on-accent)" : "var(--color-ink)",
                border: `1px solid ${
                  format === "landscape" ? "var(--color-accent)" : "var(--color-border)"
                }`,
              }}
            >
              X / Discord Card (1200×630)
            </button>
            <button
              type="button"
              onClick={() => setFormat("story")}
              className="cursor-pointer rounded-[2px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em]"
              style={{
                backgroundColor:
                  format === "story" ? "var(--color-accent)" : "var(--color-ground)",
                color:
                  format === "story" ? "var(--color-on-accent)" : "var(--color-ink)",
                border: `1px solid ${
                  format === "story" ? "var(--color-accent)" : "var(--color-border)"
                }`,
              }}
            >
              Story / Status (1080×1350)
            </button>
          </div>
          <span
            className="font-mono text-[11px]"
            style={{ color: "var(--color-ink-muted)" }}
          >
            HIGH-RES PNG CARD
          </span>
        </div>

        {/* Live Rendered PNG Preview */}
        <div
          className="flex items-center justify-center overflow-hidden rounded-[2px] p-3"
          style={{
            backgroundColor: "var(--color-surface-muted)",
            border: "1px solid var(--color-border)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewSrc}
            alt={`Rendered PNG share card for Exhibit ${exhibitNo}`}
            className={
              format === "story"
                ? "max-h-[420px] w-auto object-contain"
                : "w-full h-auto object-contain"
            }
          />
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <a
            href={downloadSrc}
            download={`insult-exhibit-${exhibitNo}-${format}.png`}
            className="inline-flex items-center justify-center gap-2 rounded-[2px] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] no-underline transition-colors"
            style={{
              backgroundColor: "var(--color-accent)",
              color: "var(--color-on-accent)",
              border: "1px solid var(--color-accent)",
            }}
          >
            <Download className="h-3.5 w-3.5" />
            Download PNG
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[2px] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors"
            style={{
              backgroundColor: "transparent",
              color: "var(--color-accent)",
              border: "1px solid var(--color-accent)",
            }}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Link Copied!" : "Copy Exhibit Link"}
          </button>

          <a
            href={xIntent}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-[2px] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] no-underline"
            style={{
              backgroundColor: "var(--color-ground)",
              color: "var(--color-ink)",
              border: "1px solid var(--color-border)",
            }}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Post to X / Twitter
          </a>

          <a
            href={waIntent}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-[2px] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] no-underline"
            style={{
              backgroundColor: "var(--color-ground)",
              color: "var(--color-ink)",
              border: "1px solid var(--color-border)",
            }}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Share to WhatsApp
          </a>
        </div>

        {typeof navigator !== "undefined" && "share" in navigator && (
          <button
            type="button"
            disabled={sharingNative}
            onClick={handleNativeShare}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[2px] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em]"
            style={{
              backgroundColor: "var(--color-surface-muted)",
              color: "var(--color-ink)",
              border: "1px solid var(--color-border)",
            }}
          >
            <Share2 className="h-3.5 w-3.5" />
            {sharingNative ? "Preparing PNG…" : "Native Share (With PNG Image)"}
          </button>
        )}

        <p
          className="font-mono text-[11px] leading-relaxed"
          style={{ color: "var(--color-ink-muted)" }}
        >
          Permalink: <span style={{ color: "var(--color-ink)" }}>{exhibitUrl}</span> — pasting
          this link on X, WhatsApp, or Discord automatically embeds the PNG card above and brings
          readers directly to this exhibit&apos;s anonymous comment thread.
        </p>
      </div>
    </div>
  );
}
