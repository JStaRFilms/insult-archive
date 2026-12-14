"use client";

import React from "react";

function computeBars(seed: string, count: number): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const widths = [2, 4, 1.5, 5, 2, 3, 1.5, 4.5];
  const res: number[] = [];
  for (let i = 0; i < count; i++) {
    h = Math.imul(h ^ (i + 13), 16777619) >>> 0;
    res.push(widths[h % widths.length]);
  }
  return res;
}

export function Barcode({
  seed,
  count = 44,
  height = 34,
  className = "",
}: {
  seed: string;
  count?: number;
  height?: number;
  className?: string;
}) {
  const bars = computeBars(seed, count);
  return (
    <div
      aria-hidden="true"
      className={`flex items-stretch gap-[2px] overflow-hidden ${className}`}
      style={{ height }}
    >
      {bars.map((w, i) => (
        <span
          key={i}
          className="block h-full shrink-0"
          style={{
            width: `${w}px`,
            backgroundColor: "var(--color-accent)",
          }}
        />
      ))}
    </div>
  );
}
