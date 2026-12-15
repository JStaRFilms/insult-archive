"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, LogOut, Moon, Plus, Shuffle, Sun } from "lucide-react";
import type { AuthSessionUser } from "@/data/types";
import type { DeviceIdentity } from "@/lib/device-tag";

export function TopNav({
  domain,
  device,
  currentUser: initialUser,
  onRandomRoast,
  onNavigateSection,
}: {
  domain: string;
  device?: DeviceIdentity | null;
  currentUser?: AuthSessionUser | null;
  onRandomRoast?: () => void;
  onNavigateSection?: (view: "feed" | "stats" | "shame", anchorId?: string) => void;
}) {
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [user, setUser] = useState<AuthSessionUser | null>(initialUser ?? null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setUser(initialUser ?? null);
  }, [initialUser]);

  useEffect(() => {
    if (initialUser !== undefined) return;
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && "user" in data) {
          setUser(data.user || null);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialUser]);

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

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header
      className="sticky top-0 z-30 -mx-4 flex h-[54px] items-center justify-between gap-2 px-4 backdrop-blur-md sm:static sm:mx-0 sm:h-auto sm:min-h-[68px] sm:flex-wrap sm:gap-3 sm:bg-transparent sm:px-0 sm:py-4 sm:backdrop-blur-none"
      style={{
        backgroundColor: "color-mix(in srgb, var(--color-ground) 90%, transparent)",
        borderBottom: "1px solid var(--color-accent)",
      }}
    >
      <Link href="/" className="flex min-w-0 items-center gap-2 no-underline">
        <svg
          width="26"
          height="26"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect width="64" height="64" rx="12" fill="var(--color-accent)" />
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
          <rect x="29.5" y="34.5" width="5" height="4" rx="1" fill="var(--color-accent)" />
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
        className="hidden items-center gap-5 font-mono text-[11px] uppercase tracking-[0.08em] lg:flex"
        style={{ color: "var(--color-ink-muted)" }}
      >
        <Link href="/" className="no-underline transition-colors hover:text-[var(--color-accent)]">
          Global Feed
        </Link>
        <Link href="/john" className="no-underline transition-colors hover:text-[var(--color-accent)]">
          @john
        </Link>
        {onNavigateSection && (
          <button
            type="button"
            onClick={() => onNavigateSection("stats", "main-panel")}
            className="cursor-pointer uppercase transition-colors hover:text-[var(--color-accent)]"
          >
            Stats
          </button>
        )}
        <Link
          href="/upload"
          className="no-underline transition-colors hover:text-[var(--color-accent)]"
        >
          Agent Prompt
        </Link>
      </nav>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {user ? (
          <>
            <Link
              href={`/${user.username}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-[2px] px-2 font-mono text-[10px] font-semibold no-underline sm:px-2.5 sm:text-[11px]"
              style={{
                backgroundColor: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink)",
              }}
            >
              <span
                className="inline-block h-2 w-2 shrink-0"
                style={{ backgroundColor: user.accentHex }}
              />
              <span className="max-w-[90px] truncate sm:max-w-[130px]">@{user.username}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              title="Sign out"
              aria-label="Sign out"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] transition-colors"
              style={{
                backgroundColor: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink-muted)",
              }}
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <>
            {device && (
              <div
                title="Anonymous guest tag — sign in anytime to claim your own @username and upload a dossier."
                className="hidden items-center gap-1.5 rounded-[2px] px-2 py-1 font-mono text-[10px] tracking-[0.04em] md:inline-flex"
                style={{
                  backgroundColor: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-ink-muted)",
                }}
              >
                <span
                  className="inline-block h-2 w-2 shrink-0"
                  style={{ backgroundColor: device.accentHex }}
                />
                <span>{device.tagCode}</span>
              </div>
            )}
            <Link
              href="/login"
              className="inline-flex h-8 items-center gap-1 rounded-[2px] px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] no-underline sm:text-[11px]"
              style={{
                backgroundColor: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                color: "var(--color-ink)",
              }}
            >
              <LogIn className="h-3 w-3" />
              <span>Sign In</span>
            </Link>
          </>
        )}

        <Link
          href="/upload"
          className="inline-flex h-8 items-center gap-1 rounded-[2px] px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] no-underline sm:px-3 sm:text-[11px]"
          style={{
            backgroundColor: "var(--color-accent)",
            color: "var(--color-on-accent)",
            border: "1px solid var(--color-accent)",
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Drop JSON</span>
          <span className="sm:hidden">Drop</span>
        </Link>

        {onRandomRoast && (
          <button
            type="button"
            onClick={onRandomRoast}
            aria-label="Random roast PNG"
            title="Random Roast PNG"
            className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] transition-colors md:inline-flex"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-ink)",
            }}
          >
            <Shuffle className="h-3.5 w-3.5" />
          </button>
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
      </div>
    </header>
  );
}
