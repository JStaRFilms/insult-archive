"use client";

import React, { useState } from "react";
import { Archive, ArchiveRestore, Check, Flame, HeartHandshake, Loader2, X } from "lucide-react";
import type { Exhibit, Severity } from "@/data/types";
import type { UiPolarity } from "@/lib/polarity-ui";

const RAGE_TIERS: Array<{ value: Severity; label: string }> = [
  { value: "nuclear", label: "Nuclear" },
  { value: "direct_insult", label: "Direct Insult" },
  { value: "roast", label: "Roast" },
  { value: "scolding", label: "Scolding" },
];

const POLITE_TIERS: Array<{ value: Severity; label: string }> = [
  { value: "nuclear", label: "On My Knees" },
  { value: "direct_insult", label: "Down Bad" },
  { value: "roast", label: "Pure Glaze" },
  { value: "scolding", label: "Too Polite" },
];

export function OwnerExhibitModal({
  exhibit,
  onClose,
  onSaved,
  onArchiveChanged,
}: {
  exhibit: Exhibit;
  onClose: () => void;
  onSaved: (updated: Exhibit) => void;
  onArchiveChanged: (updated: Exhibit) => void;
}) {
  const initialPolarity: UiPolarity =
    (exhibit as Exhibit & { polarity?: UiPolarity }).polarity === "polite" ? "polite" : "rage";
  const initialArchived = Boolean((exhibit as Exhibit & { archived?: boolean }).archived);

  const [polarity, setPolarity] = useState<UiPolarity>(initialPolarity);
  const [quote, setQuote] = useState(exhibit.quote);
  const [whatHappened, setWhatHappened] = useState(exhibit.whatHappened);
  const [model, setModel] = useState(exhibit.model);
  const [severity, setSeverity] = useState<Severity>(exhibit.severity);
  const [projectArea, setProjectArea] = useState(exhibit.projectArea);
  const [termsInput, setTermsInput] = useState(exhibit.terms.join(", "));
  const [saving, setSaving] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wordCount = quote.trim() ? quote.trim().split(/\s+/).length : 0;
  const tiers = polarity === "polite" ? POLITE_TIERS : RAGE_TIERS;
  const accentColor = polarity === "polite" ? "#1B4FD8" : "#C22B24";

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (saving || archiving) return;
    setError(null);
    setSaving(true);

    try {
      const terms = termsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 8);

      const res = await fetch(`/api/exhibit/${encodeURIComponent(exhibit.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quote: quote.trim(),
          whatHappened: whatHappened.trim(),
          model: model.trim(),
          severity,
          polarity,
          projectArea: projectArea.trim() || "General",
          terms,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save changes.");
        return;
      }
      if (data.exhibit) {
        onSaved(data.exhibit as Exhibit);
      }
      onClose();
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleArchive() {
    if (saving || archiving) return;
    setError(null);
    setArchiving(true);
    try {
      const res = await fetch(`/api/exhibit/${encodeURIComponent(exhibit.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived: !initialArchived }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update archive status.");
        return;
      }
      if (data.exhibit) {
        onArchiveChanged(data.exhibit as Exhibit);
      }
      onClose();
    } catch {
      setError("Network error while updating archive state.");
    } finally {
      setArchiving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      style={{ backgroundColor: "rgba(15, 17, 22, 0.74)" }}
      onClick={onClose}
    >
      <div
        className="no-scrollbar relative flex max-h-[92dvh] w-full max-w-xl flex-col gap-4 overflow-y-auto rounded-t-[10px] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:rounded-[2px] sm:p-6"
        style={{
          backgroundColor: "var(--color-surface)",
          border: `1.5px solid ${accentColor}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex shrink-0 items-center justify-between gap-2 pb-2.5"
          style={{ borderBottom: "1px solid var(--color-border)" }}
        >
          <div className="flex items-center gap-2">
            <span
              className="rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em]"
              style={{ backgroundColor: accentColor, color: "#FAF6F0" }}
            >
              EDIT POST
            </span>
            <span className="font-mono text-xs uppercase" style={{ color: "var(--color-ink-muted)" }}>
              #{String(exhibit.number).padStart(3, "0")}
              {initialArchived ? " · ARCHIVED" : ""}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px]"
            style={{ border: "1px solid var(--color-border)", color: "var(--color-ink)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex flex-col gap-3.5">
          {/* Polarity Switcher: Red (Rage) vs Blue (Beg & Love) */}
          <div
            className="grid grid-cols-2 gap-1 rounded-[3px] p-1"
            style={{
              backgroundColor: "var(--color-ground)",
              border: "1px solid var(--color-border)",
            }}
          >
            <button
              type="button"
              onClick={() => setPolarity("rage")}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] py-2 font-mono text-[11px] font-bold uppercase tracking-[0.05em]"
              style={{
                backgroundColor: polarity === "rage" ? "#C22B24" : "transparent",
                color: polarity === "rage" ? "#FAF6F0" : "var(--color-ink-muted)",
              }}
            >
              <Flame className="h-3.5 w-3.5" />
              Red · Rage / Roast
            </button>
            <button
              type="button"
              onClick={() => setPolarity("polite")}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] py-2 font-mono text-[11px] font-bold uppercase tracking-[0.05em]"
              style={{
                backgroundColor: polarity === "polite" ? "#1B4FD8" : "transparent",
                color: polarity === "polite" ? "#F7FAFF" : "var(--color-ink-muted)",
              }}
            >
              <HeartHandshake className="h-3.5 w-3.5" />
              Blue · Beg &amp; Love
            </button>
          </div>

          {/* Quote Editor with Word/Char Counter */}
          <label className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase">
              <span style={{ color: "var(--color-ink-muted)" }}>What you said (trim or edit)</span>
              <span style={{ color: "var(--color-ink-muted)" }}>
                {wordCount} words · {quote.length}/800 chars
              </span>
            </div>
            <textarea
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              rows={4}
              maxLength={800}
              required
              className="w-full resize-y rounded-[2px] p-3 text-sm leading-relaxed outline-none"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink)",
              }}
            />
          </label>

          {/* Context */}
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
              {polarity === "polite" ? "Why you begged / glazed it" : "Why you snapped"}
            </span>
            <textarea
              value={whatHappened}
              onChange={(e) => setWhatHappened(e.target.value)}
              rows={2}
              maxLength={320}
              required
              className="w-full resize-y rounded-[2px] p-2.5 text-xs leading-relaxed outline-none"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink)",
              }}
            />
          </label>

          {/* Model + Tier */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                AI Model
              </span>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                maxLength={55}
                required
                className="rounded-[2px] px-2.5 py-2 font-mono text-xs outline-none"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink)",
                }}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                {polarity === "polite" ? "Politeness Level" : "Intensity"}
              </span>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Severity)}
                className="rounded-[2px] px-2.5 py-2 font-mono text-xs outline-none"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink)",
                }}
              >
                {tiers.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Project Area + Terms */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                Project / Context
              </span>
              <input
                type="text"
                value={projectArea}
                onChange={(e) => setProjectArea(e.target.value)}
                maxLength={45}
                className="rounded-[2px] px-2.5 py-2 font-mono text-xs outline-none"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink)",
                }}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] uppercase" style={{ color: "var(--color-ink-muted)" }}>
                Key Phrases (comma separated)
              </span>
              <input
                type="text"
                value={termsInput}
                onChange={(e) => setTermsInput(e.target.value)}
                placeholder="please, abeg, i love you"
                className="rounded-[2px] px-2.5 py-2 font-mono text-xs outline-none"
                style={{
                  backgroundColor: "var(--color-ground)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink)",
                }}
              />
            </label>
          </div>

          {error && (
            <p className="font-mono text-xs" style={{ color: "var(--color-accent)" }}>
              {error}
            </p>
          )}

          {/* Actions: Save + Archive/Restore */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 pt-3"
            style={{ borderTop: "1px solid var(--color-border)" }}
          >
            <button
              type="button"
              disabled={saving || archiving}
              onClick={handleToggleArchive}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[2px] px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] disabled:opacity-50"
              style={{
                backgroundColor: "var(--color-ground)",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink)",
              }}
            >
              {archiving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : initialArchived ? (
                <ArchiveRestore className="h-3.5 w-3.5" />
              ) : (
                <Archive className="h-3.5 w-3.5" />
              )}
              <span>{initialArchived ? "Restore to Public" : "Archive / Hide"}</span>
            </button>

            <button
              type="submit"
              disabled={saving || archiving || quote.trim().length < 3}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[2px] px-5 font-mono text-[11px] font-bold uppercase tracking-[0.06em] disabled:opacity-50"
              style={{
                backgroundColor: accentColor,
                color: "#FAF6F0",
              }}
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              <span>{saving ? "Saving…" : "Save Changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
