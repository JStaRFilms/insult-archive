"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Moon, Shuffle, Sun } from "lucide-react";
import type { DeviceIdentity } from "@/lib/device-tag";

export function TopNav({
  domain,
  device,
  onRandomRoast,
}: {
  domain: string;
  device: DeviceIdentity | null;
  onRandomRoast?: () => void;
}) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("insult_archive_theme");
    if (saved === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      setDark(true);
    }
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.setAttribute("data-theme", "dark");
      window.localStorage.setItem("insult_archive_theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
      window.localStorage.setItem("insult_archive_theme", "light");
    }
  }

  return (
    <header
      className="flex flex-wrap items-center justify-between gap-3 py-4"
      style={{ borderBottom: "1px solid var(--color-accent)" }}
    >
      <Link href="/" className="flex items-center gap-3 no-underline">
        <span
          className="inline-flex h-6 w-6 items-center justify-center font-mono text-xs font-bold"
          style={{
            border: "1.5px solid var(--color-accent)",
            color: "var(--color-accent)",
          }}
        >
          №
        </span>
        <span
          className="font-mono text-xs font-semibold uppercase tracking-[0.08em] sm:text-[13px]"
          style={{ color: "var(--color-accent)" }}
        >
          {domain}
        </span>
      </Link>

      <nav
        className="hidden items-center gap-6 font-mono text-[11px] uppercase tracking-[0.08em] lg:flex"
        style={{ color: "var(--color-ink-muted)" }}
      >
        <Link href="/#exhibits" className="transition-colors hover:text-[var(--color-accent)]">
          Feed
        </Link>
        <Link href="/#telemetry" className="transition-colors hover:text-[var(--color-accent)]">
          Stats
        </Link>
        <Link href="/#hall-of-shame" className="transition-colors hover:text-[var(--color-accent)]">
          Hall of Shame
        </Link>
        <Link href="/#vocabulary" className="transition-colors hover:text-[var(--color-accent)]">
          Top Insults
        </Link>
      </nav>

      <div className="flex items-center gap-2">
        {device ? (
          <div
            title="Auto-generated anonymous tag for this browser/device. Every comment & vote you drop carries this tag."
            className="inline-flex items-center gap-2 rounded-[2px] px-2.5 py-1.5 font-mono text-[11px] tracking-[0.05em]"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-ink)",
            }}
          >
            <span
              className="inline-block h-2 w-2 shrink-0"
              style={{ backgroundColor: device.accentHex }}
            />
            <strong>{device.tagCode}</strong>
            <span
              className="hidden sm:inline"
              style={{ color: "var(--color-ink-muted)" }}
            >
              {device.handle}
            </span>
          </div>
        ) : (
          <div
            className="inline-flex items-center gap-2 rounded-[2px] px-2.5 py-1.5 font-mono text-[11px]"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-ink-muted)",
            }}
          >
            ASSIGNING TAG…
          </div>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle light or dark archival mode"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] transition-colors"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            color: "var(--color-ink)",
          }}
        >
          {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>

        {onRandomRoast && (
          <button
            type="button"
            onClick={onRandomRoast}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors"
            style={{
              backgroundColor: "var(--color-accent)",
              color: "var(--color-on-accent)",
              border: "1px solid var(--color-accent)",
            }}
          >
            <Shuffle className="h-3 w-3" />
            <span className="hidden sm:inline">Random Roast</span>
          </button>
        )}
      </div>
    </header>
  );
}
