"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, MessageSquare, Send } from "lucide-react";
import type { AuthSessionUser } from "@/data/types";
import type { DeviceIdentity } from "@/lib/device-tag";
import { getReactionLabels, type UiPolarity } from "@/lib/polarity-ui";
import type { ExhibitSocialState, ReactionKey } from "@/lib/social-store";

function formatRelative(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "just now";
  const m = Math.floor(diffSec / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function ExhibitSocialPanel({
  exhibitId,
  device,
  currentUser,
  polarity = "rage",
  compact = false,
  onSummaryChange,
}: {
  exhibitId: string;
  device: DeviceIdentity | null;
  currentUser?: AuthSessionUser | null;
  polarity?: UiPolarity;
  compact?: boolean;
  onSummaryChange?: (
    exhibitId: string,
    reactions: Record<ReactionKey, number>,
    commentCount: number,
    myReactions?: ReactionKey[]
  ) => void;
}) {
  const [state, setState] = useState<ExhibitSocialState | null>(null);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/social/${encodeURIComponent(exhibitId)}`, {
        headers: device ? { "x-device-id": device.deviceId } : {},
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as ExhibitSocialState;
        setState(data);
        onSummaryChange?.(exhibitId, data.reactions, data.comments.length, data.myReactions);
      }
    } finally {
      setLoading(false);
    }
  }, [exhibitId, device, onSummaryChange]);

  useEffect(() => {
    load();
  }, [load]);

  async function sendAction(payload: Record<string, string>) {
    if (!device) return;
    setError(null);
    const res = await fetch(`/api/social/${encodeURIComponent(exhibitId)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-device-id": device.deviceId,
      },
      body: JSON.stringify({ ...payload, deviceId: device.deviceId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not save.");
      return;
    }
    setState(data as ExhibitSocialState);
    onSummaryChange?.(exhibitId, data.reactions, data.comments.length, data.myReactions);
  }

  async function handleCommentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim() || submitting) return;
    setSubmitting(true);
    try {
      await sendAction({ action: "comment", body: draft.trim() });
      setDraft("");
    } finally {
      setSubmitting(false);
    }
  }

  const reactions = state?.reactions || {
    deserved: 0,
    cooked: 0,
    models_fault: 0,
    too_harsh: 0,
  };
  const myReactions = state?.myReactions || [];
  const comments = state?.comments || [];

  const labels = getReactionLabels(polarity);
  const reactionMeta: Array<{ key: ReactionKey; label: string }> = [
    { key: "deserved", label: labels.deserved },
    { key: "cooked", label: labels.cooked },
    { key: "models_fault", label: labels.models_fault },
    { key: "too_harsh", label: labels.too_harsh },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Verdict reaction buttons */}
      <div className="flex flex-wrap gap-2">
        {reactionMeta.map((item) => {
          const active = myReactions.includes(item.key);
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => sendAction({ action: "react", reaction: item.key })}
              className="cursor-pointer rounded-[2px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.07em] transition-colors"
              style={{
                backgroundColor: active ? "var(--color-accent)" : "var(--color-ground)",
                color: active ? "var(--color-on-accent)" : "var(--color-ink)",
                border: `1px solid ${active ? "var(--color-accent)" : "var(--color-border)"}`,
              }}
            >
              {item.label} · {reactions[item.key]}
            </button>
          );
        })}
      </div>

      {/* Comment composer (Account @username or anonymous device tag) */}
      <div
        className="flex flex-col gap-3 rounded-[2px] p-4"
        style={{
          backgroundColor: compact ? "var(--color-ground)" : "var(--color-surface)",
          border: "1px solid var(--color-border)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em]"
            style={{ color: "var(--color-ink)" }}
          >
            <MessageSquare className="h-3.5 w-3.5" style={{ color: "var(--color-accent)" }} />
            JURY THREAD ({comments.length})
          </span>

          {currentUser ? (
            <span
              className="inline-flex items-center gap-1.5 font-mono text-[11px]"
              style={{ color: "var(--color-ink-muted)" }}
            >
              <span
                className="inline-block h-2 w-2"
                style={{ backgroundColor: currentUser.accentHex }}
              />
              POSTING AS{" "}
              <Link
                href={`/${currentUser.username}`}
                className="font-bold no-underline hover:underline"
                style={{ color: "var(--color-accent)" }}
              >
                @{currentUser.username}
              </Link>
            </span>
          ) : device ? (
            <span
              className="inline-flex items-center gap-1.5 font-mono text-[11px]"
              style={{ color: "var(--color-ink-muted)" }}
            >
              <span
                className="inline-block h-2 w-2"
                style={{ backgroundColor: device.accentHex }}
              />
              <span>
                ANON <strong style={{ color: "var(--color-ink)" }}>{device.tagCode}</strong>
              </span>
              <span>·</span>
              <Link
                href="/login"
                className="no-underline hover:underline"
                style={{ color: "var(--color-accent)" }}
              >
                Use @username
              </Link>
            </span>
          ) : null}
        </div>

        <form onSubmit={handleCommentSubmit} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={500}
            placeholder={
              currentUser
                ? `Reply as @${currentUser.username}…`
                : "Drop a verdict anonymously (or sign in to post as @username)…"
            }
            className="flex-1 rounded-[2px] px-3 py-2 font-mono text-xs outline-none focus:border-[var(--color-accent)]"
            style={{
              backgroundColor: compact ? "var(--color-surface)" : "var(--color-ground)",
              border: "1px solid var(--color-border)",
              color: "var(--color-ink)",
            }}
          />
          <button
            type="submit"
            disabled={submitting || draft.trim().length < 2}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              backgroundColor: "var(--color-accent)",
              color: "var(--color-on-accent)",
              border: "1px solid var(--color-accent)",
            }}
          >
            <Send className="h-3 w-3" />
            {submitting ? "POSTING…" : "POST"}
          </button>
        </form>

        {error && (
          <p className="font-mono text-xs" style={{ color: "var(--color-accent)" }}>
            {error}
          </p>
        )}

        {/* Comment List */}
        {loading ? (
          <p className="font-mono text-xs" style={{ color: "var(--color-ink-muted)" }}>
            Loading thread…
          </p>
        ) : comments.length === 0 ? (
          <p className="font-mono text-xs" style={{ color: "var(--color-ink-muted)" }}>
            No replies yet. Drop the first take on this exhibit.
          </p>
        ) : (
          <div className="flex flex-col divide-y" style={{ borderColor: "var(--color-border)" }}>
            {comments.map((c) => (
              <article
                key={c.id}
                className="flex flex-col gap-2 py-3 first:pt-1 last:pb-0"
                style={{ borderColor: "var(--color-border)" }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px]">
                    <span
                      className="inline-block h-2 w-2"
                      style={{ backgroundColor: c.accentHex }}
                    />
                    {c.username ? (
                      <>
                        <Link
                          href={`/${c.username}`}
                          className="font-bold no-underline hover:underline"
                          style={{ color: "var(--color-accent)" }}
                        >
                          @{c.username}
                        </Link>
                        <span
                          className="rounded-[2px] px-1.5 py-0.5 text-[9px] font-semibold uppercase"
                          style={{
                            backgroundColor: "var(--color-accent-soft)",
                            color: "var(--color-accent)",
                          }}
                        >
                          MEMBER
                        </span>
                      </>
                    ) : (
                      <>
                        <strong style={{ color: "var(--color-ink)" }}>{c.tagCode}</strong>
                        <span style={{ color: "var(--color-ink-muted)" }}>{c.handle}</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px]">
                    <span style={{ color: "var(--color-ink-muted)" }}>
                      {formatRelative(c.createdAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => sendAction({ action: "upvote", commentId: c.id })}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] px-2 py-0.5 transition-colors"
                      style={{
                        backgroundColor: c.upvotedByMe
                          ? "var(--color-accent-soft)"
                          : "transparent",
                        color: c.upvotedByMe
                          ? "var(--color-accent)"
                          : "var(--color-ink-muted)",
                        border: `1px solid ${
                          c.upvotedByMe ? "var(--color-accent)" : "var(--color-border)"
                        }`,
                      }}
                    >
                      <ArrowUp className="h-3 w-3" />
                      {c.upvotes}
                    </button>
                  </div>
                </div>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--color-ink)" }}
                >
                  {c.body}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
