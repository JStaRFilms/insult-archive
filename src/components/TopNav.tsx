"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Moon, Shuffle, Sun } from "lucide-react";
import type { DeviceIdentity } from "@/lib/device-tag";

export function TopNav({
  domain,
  device,
  onRandomRoast,
  onNavigateSection,
}: {
  domain: string;
  device: DeviceIdentity | null;
  onRandomRoast?: () => void;
  onNavigateSection?: (view: "feed" | "stats" | "shame", anchorId?: string) => void;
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
      className="sticky top-0 z-30 -mx-4 flex h-[54px] items-center justify-between gap-2 px-4 backdrop-blur-md sm:static sm:mx-0 sm:h-auto sm:flex-wrap sm:gap-3 sm:bg-transparent sm:px-0 sm:py-4 sm:backdrop-blur-none"
      style={{
        backgroundColor: "color-mix(in srgb, var(--color-ground) 90%, transparent)",
        borderBottom: "1px solid var(--color-accent)",
      }}
    >
      <Link href="/" className="flex min-w-0 items-center gap-2.5 no-underline">
        <svg
          width="26"
          height="26"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect width="64" height="64" rx="12" fill="#C22B24" />
          <rect
            x="5"
            y="5"
            width="54"
            height="54"
            rx="8"
            stroke="#F3F0EA"
            strokeWidth="2.5"
            strokeOpacity="0.88"
          />
          <path d="M16 16H48V41H31L21 49V41H16V16Z" fill="#F3F0EA" />
          <rect x="29.5" y="21" width="5" height="11.5" rx="1" fill="#1C1715" />
          <rect x="29.5" y="34.5" width="5" height="4" rx="1" fill="#C22B24" />
        </svg>
        <span
          className="truncate font-display text-[15px] font-bold tracking-[-0.02em] sm:hidden"
          style={{ color: "var(--color-ink)" }}
        >
          Insult Dossier
        </span>
        <span
          className="hidden font-mono text-[13px] font-semibold uppercase tracking-[0.08em] sm:inline"
          style={{ color: "var(--color-accent)" }}
        >
          {domain}
        </span>
      </Link>

      <nav
        className="hidden items-center gap-6 font-mono text-[11px] uppercase tracking-[0.08em] lg:flex"
        style={{ color: "var(--color-ink-muted)" }}
      >
        {onNavigateSection ? (
          <>
            <button
              type="button"
              onClick={() => onNavigateSection("feed", "main-panel")}
              className="cursor-pointer uppercase transition-colors hover:text-[var(--color-accent)]"
            >
              Feed
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection("stats", "main-panel")}
              className="cursor-pointer uppercase transition-colors hover:text-[var(--color-accent)]"
            >
              Stats
            </button>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById("hall-of-shame")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
              className="cursor-pointer uppercase transition-colors hover:text-[var(--color-accent)]"
            >
              Hall of Shame
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection("stats", "vocabulary")}
              className="cursor-pointer uppercase transition-colors hover:text-[var(--color-accent)]"
            >
              Top Insults
            </button>
          </>
        ) : (
          <>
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
          </>
        )}
      </nav>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {device ? (
          <div
            title="Auto-generated anonymous tag for this browser/device. Every comment & vote you drop carries this tag."
            className="inline-flex items-center gap-1.5 rounded-[2px] px-2 py-1 font-mono text-[10px] tracking-[0.04em] sm:gap-2 sm:px-2.5 sm:py-1.5 sm:text-[11px]"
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
            className="inline-flex items-center gap-2 rounded-[2px] px-2 py-1 font-mono text-[10px] sm:px-2.5 sm:py-1.5 sm:text-[11px]"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-ink-muted)",
            }}
          >
            TAG…
          </div>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle light or dark mode"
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
            className="hidden cursor-pointer items-center gap-1.5 rounded-[2px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors sm:inline-flex"
            style={{
              backgroundColor: "var(--color-accent)",
              color: "var(--color-on-accent)",
              border: "1px solid var(--color-accent)",
            }}
          >
            <Shuffle className="h-3 w-3" />
            <span>Random Roast</span>
          </button>
        )}
      </div>
    </header>
  );
}
