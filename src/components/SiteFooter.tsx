import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  return (
    <footer
      className="mt-12 flex flex-col gap-4 pt-6"
      style={{ borderTop: "1.5px solid var(--color-border)" }}
    >
      <div
        className="flex flex-col justify-between gap-4 rounded-[2px] p-4 sm:flex-row sm:items-center sm:p-5"
        style={{
          backgroundColor: "var(--color-surface)",
          border: "1px solid var(--color-border)",
        }}
      >
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.1em]">
            <span style={{ color: "var(--color-accent)" }}>BUILT BY JSTAR</span>
            <span style={{ color: "var(--color-border-strong)" }}>·</span>
            <Link
              href="/john"
              className="no-underline hover:underline"
              style={{ color: "var(--color-ink-muted)" }}
            >
              @john
            </Link>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: "var(--color-ink-muted)" }}>
            Enjoying the roasts? Check out what I actually ship when I&apos;m not yelling at AI models:
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="https://jstarstudios.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[2px] px-3.5 py-2 font-mono text-xs font-semibold no-underline transition-colors hover:border-[var(--color-accent)]"
            style={{
              backgroundColor: "var(--color-ground)",
              border: "1px solid var(--color-border-strong)",
              color: "var(--color-ink)",
            }}
          >
            <span>jstarstudios.com</span>
            <ArrowUpRight className="h-3.5 w-3.5" style={{ color: "var(--color-accent)" }} />
          </a>

          <a
            href="https://meloschool.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[2px] px-3.5 py-2 font-mono text-xs font-semibold no-underline transition-colors"
            style={{
              backgroundColor: "var(--color-accent)",
              border: "1px solid var(--color-accent)",
              color: "var(--color-on-accent)",
            }}
          >
            <span>meloschool.com</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.06em]"
        style={{ color: "var(--color-ink-muted)" }}
      >
        <span>INSULT.JSTARSTUDIOS.COM · PUBLIC AI ROAST SOCIAL FEED</span>
        <span>VOTE VERDICTS · DROP YOUR OWN DOSSIER</span>
      </div>
    </footer>
  );
}
