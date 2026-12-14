"use client";

import React, { useState } from "react";
import type { ArchiveAnalytics, TriggerCategory } from "@/data/types";

export function TelemetrySection({
  analytics,
  onFilterByModel,
  onFilterByComputer,
  onFilterByTrigger,
  onFilterByTerm,
}: {
  analytics: ArchiveAnalytics;
  onFilterByModel: (model: string) => void;
  onFilterByComputer: (computer: string) => void;
  onFilterByTrigger: (trigger: TriggerCategory) => void;
  onFilterByTerm: (term: string) => void;
}) {
  const [chartTab, setChartTab] = useState<"hour" | "day" | "month">("hour");
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);

  const maxHour = Math.max(1, ...analytics.byHourWat);
  const peakHour = analytics.byHourWat.indexOf(maxHour);

  // Late night (22..03 WAT)
  const lateNightCount =
    analytics.byHourWat[22] +
    analytics.byHourWat[23] +
    analytics.byHourWat[0] +
    analytics.byHourWat[1] +
    analytics.byHourWat[2] +
    analytics.byHourWat[3];
  const totalHourEvents = Math.max(
    1,
    analytics.byHourWat.reduce((a, b) => a + b, 0)
  );
  const lateNightPct = Math.round((lateNightCount / totalHourEvents) * 100);

  const totalInput = Math.max(1, analytics.inputStyle.typed + analytics.inputStyle.voice);
  const typedPct = Math.round((analytics.inputStyle.typed / totalInput) * 100);
  const voicePct = 100 - typedPct;

  const topTrigger = analytics.byTrigger[0];
  const totalTriggers = Math.max(
    1,
    analytics.byTrigger.reduce((s, t) => s + t.count, 0)
  );
  const topTriggerPct = topTrigger
    ? Math.round((topTrigger.count / totalTriggers) * 100)
    : 0;

  const primaryMachine = analytics.byComputer[0];
  const maxCompAngry = Math.max(1, ...analytics.byComputer.map((c) => c.angryCount));
  const maxDay = Math.max(1, ...analytics.byDayOfWeekWat.map((d) => d.count));
  const maxMonth = Math.max(1, ...analytics.byMonth.map((m) => m.count));

  return (
    <section
      id="telemetry"
      className="flex flex-col gap-6 py-8 sm:py-10"
      style={{ borderBottom: "1px solid var(--color-border)" }}
    >
      {/* Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em]"
            style={{
              backgroundColor: "var(--color-accent-soft)",
              color: "var(--color-accent)",
              border: "1px solid var(--color-accent)",
            }}
          >
            SECTION 02
          </span>
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] sm:text-[28px]">
            When, Where &amp; Why I Snapped
          </h2>
        </div>
        <span
          className="font-mono text-[11px] uppercase tracking-[0.06em]"
          style={{ color: "var(--color-ink-muted)" }}
        >
          ALL TIMESTAMPS NORMALIZED TO WAT (UTC+1)
        </span>
      </div>

      {/* 4 KPI MetricCells */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div
          className="flex flex-col gap-1 rounded-[2px] p-4"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <span
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
            style={{ color: "var(--color-ink-muted)" }}
          >
            PEAK RAGE HOUR (WAT)
          </span>
          <span
            className="font-display text-[28px] font-bold leading-tight tracking-[-0.02em]"
            style={{ color: "var(--color-accent)" }}
          >
            {String(peakHour).padStart(2, "0")}:00 WAT
          </span>
          <span className="font-mono text-[11px]" style={{ color: "var(--color-ink-muted)" }}>
            {maxHour} outbursts at {String(peakHour).padStart(2, "0")}:00 · {lateNightPct}% late-night
          </span>
        </div>

        <div
          className="flex flex-col gap-1 rounded-[2px] p-4"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <span
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
            style={{ color: "var(--color-ink-muted)" }}
          >
            PRIMARY RAGE MACHINE
          </span>
          <span className="font-display text-[28px] font-bold leading-tight tracking-[-0.02em]">
            {primaryMachine?.computer || "JOHNSAX"}
          </span>
          <span className="font-mono text-[11px]" style={{ color: "var(--color-ink-muted)" }}>
            {primaryMachine?.angryCount || 0} hits ·{" "}
            {analytics.byComputer.find((c) => c.computer === "vmi3718003")?.angryCount || 0} VPS ·{" "}
            {analytics.byComputer.find((c) => c.computer === "MSI")?.angryCount || 0} MSI
          </span>
        </div>

        <div
          className="flex flex-col gap-1 rounded-[2px] p-4"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <span
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
            style={{ color: "var(--color-ink-muted)" }}
          >
            VOICE VS TYPED RAGE
          </span>
          <span className="font-display text-[28px] font-bold leading-tight tracking-[-0.02em]">
            {voicePct >= typedPct ? `${voicePct}% VOICE` : `${typedPct}% TYPED`}
          </span>
          <span className="font-mono text-[11px]" style={{ color: "var(--color-ink-muted)" }}>
            {voicePct >= typedPct
              ? `${typedPct}% typed · voice notes catch typos like “rage, bating”`
              : `${voicePct}% voice-dictated (“on-slope”, “rage, bating”)`}
          </span>
        </div>

        <div
          className="flex flex-col gap-1 rounded-[2px] p-4"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <span
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
            style={{ color: "var(--color-ink-muted)" }}
          >
            #1 RAGE TRIGGER
          </span>
          <span
            className="font-display text-[28px] font-bold leading-tight tracking-[-0.02em]"
            style={{ color: "var(--color-accent)" }}
          >
            {topTriggerPct}% {topTrigger?.category.split(" ")[0].toUpperCase()}
          </span>
          <span className="font-mono text-[11px]" style={{ color: "var(--color-ink-muted)" }}>
            {topTrigger?.category} ({topTrigger?.count} incidents)
          </span>
        </div>
      </div>

      {/* Main Telemetry Grid: Time Chart (Left) + Computers & Devices (Right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Time-of-Day / Day-of-Week / Monthly Switchable Chart */}
        <div
          className="flex flex-col justify-between gap-4 rounded-[2px] p-5 lg:col-span-7"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em]">
              {chartTab === "hour"
                ? "24-HOUR RAGE CLOCK (WAT)"
                : chartTab === "day"
                ? "OUTBURSTS BY DAY OF WEEK"
                : "2026 MONTHLY RAGE TIMELINE"}
            </span>
            <div className="flex gap-1">
              {(
                [
                  ["hour", "24H CLOCK"],
                  ["day", "DAY OF WEEK"],
                  ["month", "2026 MONTHS"],
                ] as const
              ).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setChartTab(tab)}
                  className="cursor-pointer rounded-[2px] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em]"
                  style={{
                    backgroundColor:
                      chartTab === tab ? "var(--color-accent)" : "var(--color-ground)",
                    color:
                      chartTab === tab ? "var(--color-on-accent)" : "var(--color-ink-muted)",
                    border: `1px solid ${
                      chartTab === tab ? "var(--color-accent)" : "var(--color-border)"
                    }`,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {chartTab === "hour" && (
            <>
              <div className="grid h-40 grid-cols-[repeat(24,minmax(0,1fr))] items-end gap-[2px] pt-4 sm:gap-1">
                {analytics.byHourWat.map((count, hr) => {
                  const pct = Math.max(6, Math.round((count / maxHour) * 100));
                  const isPeak = count >= maxHour * 0.75 && count > 0;
                  const isMid = !isPeak && count >= maxHour * 0.4 && count > 0;
                  return (
                    <div
                      key={hr}
                      onMouseEnter={() => setHoveredHour(hr)}
                      onMouseLeave={() => setHoveredHour(null)}
                      className="flex h-full flex-col items-center justify-end gap-1.5"
                      title={`${String(hr).padStart(2, "0")}:00 WAT — ${count} outbursts`}
                    >
                      <div
                        className="w-full transition-all"
                        style={{
                          height: `${count === 0 ? 4 : pct}%`,
                          backgroundColor: isPeak
                            ? "var(--color-accent)"
                            : isMid
                            ? "var(--color-amber)"
                            : "var(--color-border)",
                        }}
                      />
                      <span
                        className="font-mono text-[8px] sm:text-[9px]"
                        style={{
                          color:
                            hoveredHour === hr || isPeak
                              ? "var(--color-accent)"
                              : "var(--color-ink-muted)",
                          fontWeight: isPeak ? 700 : 400,
                        }}
                      >
                        <span className="sm:hidden">{hr % 4 === 0 ? String(hr).padStart(2, "0") : ""}</span>
                        <span className="hidden sm:inline">{hr % 2 === 0 ? String(hr).padStart(2, "0") : ""}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
              <div
                className="flex flex-wrap items-center justify-between gap-2 pt-3 font-mono text-[11px]"
                style={{
                  borderTop: "1px solid var(--color-border)",
                  color: "var(--color-ink-muted)",
                }}
              >
                <span>
                  {hoveredHour !== null
                    ? `HOUR ${String(hoveredHour).padStart(2, "0")}:00 WAT → ${analytics.byHourWat[hoveredHour]} OUTBURSTS`
                    : `PEAK HOUR: ${String(peakHour).padStart(2, "0")}:00 WAT (${maxHour} HITS)`}
                </span>
                <span>LATE-NIGHT SHARE (22:00–04:00): {lateNightPct}%</span>
              </div>
            </>
          )}

          {chartTab === "day" && (
            <>
              <div className="grid h-40 grid-cols-7 items-end gap-3 pt-4">
                {analytics.byDayOfWeekWat.map((d) => {
                  const pct = Math.max(8, Math.round((d.count / maxDay) * 100));
                  const isPeak = d.count === maxDay;
                  return (
                    <div key={d.day} className="flex h-full flex-col items-center justify-end gap-2">
                      <span
                        className="font-mono text-[11px] font-semibold"
                        style={{ color: isPeak ? "var(--color-accent)" : "var(--color-ink-muted)" }}
                      >
                        {d.count}
                      </span>
                      <div
                        className="w-full"
                        style={{
                          height: `${pct}%`,
                          backgroundColor: isPeak ? "var(--color-accent)" : "var(--color-amber)",
                        }}
                      />
                      <span
                        className="font-mono text-[11px] uppercase"
                        style={{ color: "var(--color-ink-muted)" }}
                      >
                        {d.day}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div
                className="pt-3 font-mono text-[11px]"
                style={{
                  borderTop: "1px solid var(--color-border)",
                  color: "var(--color-ink-muted)",
                }}
              >
                COMPUTED IN WEST AFRICA TIME (WAT / UTC+1)
              </div>
            </>
          )}

          {chartTab === "month" && (
            <>
              <div className="grid h-40 items-end gap-2 pt-4" style={{ gridTemplateColumns: `repeat(${analytics.byMonth.length}, minmax(0, 1fr))` }}>
                {analytics.byMonth.map((m) => {
                  const pct = Math.max(6, Math.round((m.count / maxMonth) * 100));
                  const isPeak = m.count === maxMonth;
                  return (
                    <div key={m.month} className="flex h-full flex-col items-center justify-end gap-1.5">
                      <span
                        className="font-mono text-[10px] font-semibold"
                        style={{ color: isPeak ? "var(--color-accent)" : "var(--color-ink-muted)" }}
                      >
                        {m.count}
                      </span>
                      <div
                        className="w-full"
                        style={{
                          height: `${m.count === 0 ? 4 : pct}%`,
                          backgroundColor: isPeak
                            ? "var(--color-accent)"
                            : m.count > 0
                            ? "var(--color-amber)"
                            : "var(--color-border)",
                        }}
                      />
                      <span
                        className="font-mono text-[10px]"
                        style={{ color: "var(--color-ink-muted)" }}
                      >
                        {m.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div
                className="pt-3 font-mono text-[11px]"
                style={{
                  borderTop: "1px solid var(--color-border)",
                  color: "var(--color-ink-muted)",
                }}
              >
                SPAN: {analytics.dateRange.first} → {analytics.dateRange.last}
              </div>
            </>
          )}
        </div>

        {/* Computers & Devices Breakdown */}
        <div
          className="flex flex-col justify-between gap-4 rounded-[2px] p-5 lg:col-span-5"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em]">
              COMPUTERS &amp; DEVICES
            </span>
            <span className="font-mono text-[10px]" style={{ color: "var(--color-ink-muted)" }}>
              CLICK TO FILTER
            </span>
          </div>

          <div className="flex flex-col gap-3 font-mono text-xs">
            {analytics.byComputer.map((comp) => {
              const widthPct =
                comp.angryCount === 0
                  ? 0
                  : Math.max(4, Math.round((comp.angryCount / maxCompAngry) * 100));
              const clickable = comp.status !== "unreachable";
              return (
                <button
                  key={comp.computer}
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && onFilterByComputer(comp.computer)}
                  className="flex flex-col gap-1 text-left transition-opacity enabled:cursor-pointer enabled:hover:opacity-80 disabled:opacity-60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold" style={{ color: "var(--color-ink)" }}>
                      {comp.computer}{" "}
                      <span className="font-normal" style={{ color: "var(--color-ink-muted)" }}>
                        · {comp.os}
                      </span>
                    </span>
                    <strong style={{ color: comp.angryCount > 0 ? "var(--color-accent)" : "var(--color-ink-muted)" }}>
                      {comp.status === "unreachable" ? "OFFLINE" : `${comp.angryCount} HITS`}
                    </strong>
                  </div>
                  <div
                    className="h-1.5 w-full"
                    style={{ backgroundColor: "var(--color-surface-muted)" }}
                  >
                    <div
                      className="h-full"
                      style={{
                        width: `${widthPct}%`,
                        backgroundColor:
                          comp.computer === "JOHNSAX"
                            ? "var(--color-accent)"
                            : comp.computer === "vmi3718003"
                            ? "var(--color-amber)"
                            : "var(--color-ink-muted)",
                      }}
                    />
                  </div>
                  <span className="text-[10px]" style={{ color: "var(--color-ink-muted)" }}>
                    {comp.note}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="flex flex-wrap justify-between gap-2 pt-3 font-mono text-[11px]"
            style={{
              borderTop: "1px solid var(--color-border)",
              color: "var(--color-ink-muted)",
            }}
          >
            {analytics.byDeviceChannel.map((ch) => (
              <span key={ch.channel}>
                {ch.channel}: <strong style={{ color: "var(--color-ink)" }}>{ch.pct}%</strong>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Triggers + Vocabulary Word Board */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Top Rage Triggers */}
        <div
          className="flex flex-col gap-3 rounded-[2px] p-5 lg:col-span-6"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em]">
            WHAT ACTUALLY SETS ME OFF (BY TRIGGER)
          </span>
          <div className="flex flex-col divide-y" style={{ borderColor: "var(--color-border)" }}>
            {analytics.byTrigger.map((t) => {
              const pct = Math.round((t.count / totalTriggers) * 100);
              return (
                <button
                  key={t.category}
                  type="button"
                  onClick={() => onFilterByTrigger(t.category)}
                  className="flex cursor-pointer items-center justify-between gap-3 py-2.5 text-left transition-colors hover:text-[var(--color-accent)]"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <div>
                    <div className="font-display text-sm font-semibold">{t.category}</div>
                    <div className="font-mono text-[11px]" style={{ color: "var(--color-ink-muted)" }}>
                      {t.description}
                    </div>
                  </div>
                  <span
                    className="shrink-0 rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-semibold"
                    style={{
                      backgroundColor: "var(--color-surface-muted)",
                      color: "var(--color-ink)",
                    }}
                  >
                    {t.count} · {pct}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Insult Vocabulary Board */}
        <div
          id="vocabulary"
          className="flex flex-col gap-3 rounded-[2px] p-5 lg:col-span-6"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em]">
              INSULT VOCABULARY BOARD
            </span>
            <span className="font-mono text-[10px]" style={{ color: "var(--color-ink-muted)" }}>
              CLICK ANY TERM TO FILTER EXHIBITS
            </span>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {analytics.topTerms.map((item) => (
              <button
                key={item.term}
                type="button"
                onClick={() => onFilterByTerm(item.term)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] px-2.5 py-1.5 font-mono text-xs uppercase tracking-[0.05em] transition-colors hover:border-[var(--color-accent)]"
                style={{
                  backgroundColor:
                    item.tier === "personal"
                      ? "var(--color-accent-soft)"
                      : "var(--color-ground)",
                  color:
                    item.tier === "personal" ? "var(--color-accent)" : "var(--color-ink)",
                  border: `1px solid ${
                    item.tier === "personal" ? "var(--color-accent)" : "var(--color-border)"
                  }`,
                }}
              >
                <span>{item.term}</span>
                <span className="opacity-70">×{item.count}</span>
              </button>
            ))}
          </div>

          <div
            className="mt-auto pt-3 font-mono text-[11px]"
            style={{
              borderTop: "1px solid var(--color-border)",
              color: "var(--color-ink-muted)",
            }}
          >
            SURFACES SCANNED:{" "}
            {analytics.bySurface
              .slice(0, 5)
              .map((s) => `${s.surface} (${s.angryCount})`)
              .join(" · ")}
          </div>
        </div>
      </div>

      {/* Model Rage Rate Strip (clickable) */}
      <div
        className="flex flex-col gap-3 rounded-[2px] p-5"
        style={{
          backgroundColor: "var(--color-surface)",
          border: "1px solid var(--color-border)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em]">
            MODEL BREAKDOWN — OUTBURSTS, DIRECT INSULTS &amp; RAGE RATE
          </span>
          <span className="font-mono text-[10px]" style={{ color: "var(--color-ink-muted)" }}>
            CLICK A MODEL TO INSPECT ITS RECEIPTS
          </span>
        </div>
        <div className="no-scrollbar overflow-x-auto">
          <table className="w-full border-collapse font-mono text-xs">
            <thead>
              <tr
                className="text-left text-[10px] uppercase tracking-[0.08em]"
                style={{
                  color: "var(--color-ink-muted)",
                  borderBottom: "1px solid var(--color-border)",
                }}
              >
                <th className="py-2 pr-4">Model</th>
                <th className="py-2 pr-4">Platform</th>
                <th className="py-2 pr-4 text-right">Outbursts</th>
                <th className="py-2 pr-4 text-right">Direct Insults</th>
                <th className="py-2 pr-4 text-right">Messages</th>
                <th className="py-2 pr-4 text-right">Rage / 100 Msgs</th>
                <th className="py-2">Signature Sin</th>
              </tr>
            </thead>
            <tbody>
              {analytics.byModel.map((m) => {
                const rate =
                  m.totalMessages > 0
                    ? ((m.angryCount / m.totalMessages) * 100).toFixed(1)
                    : "—";
                return (
                  <tr
                    key={m.model}
                    onClick={() => onFilterByModel(m.model)}
                    className="cursor-pointer transition-colors hover:bg-[var(--color-accent-soft)]"
                    style={{ borderBottom: "1px solid var(--color-border)" }}
                  >
                    <td className="py-2.5 pr-4 font-display text-sm font-bold">{m.model}</td>
                    <td className="py-2.5 pr-4" style={{ color: "var(--color-ink-muted)" }}>
                      {m.provider}
                    </td>
                    <td
                      className="py-2.5 pr-4 text-right font-semibold"
                      style={{ color: "var(--color-accent)" }}
                    >
                      {m.angryCount}
                    </td>
                    <td className="py-2.5 pr-4 text-right">{m.directInsultCount}</td>
                    <td className="py-2.5 pr-4 text-right" style={{ color: "var(--color-ink-muted)" }}>
                      {m.totalMessages > 0 ? m.totalMessages.toLocaleString() : "—"}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-semibold">
                      {rate === "—" ? "—" : `${rate}%`}
                    </td>
                    <td className="py-2.5 text-[11px]" style={{ color: "var(--color-ink-muted)" }}>
                      {m.signatureSin}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
