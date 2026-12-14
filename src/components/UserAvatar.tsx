import React from "react";

export function UserAvatar({
  username,
  displayName,
  avatarUrl,
  accentHex = "#C22B24",
  size = "sm",
}: {
  username: string;
  displayName?: string;
  avatarUrl?: string | null;
  accentHex?: string;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  const dims =
    size === "xs"
      ? "h-6 w-6 text-[10px]"
      : size === "sm"
      ? "h-8 w-8 text-xs"
      : size === "md"
      ? "h-11 w-11 text-sm"
      : "h-[82px] w-[82px] text-2xl";

  const initials = (displayName || username || "AI")
    .replace(/^@/, "")
    .slice(0, 2)
    .toUpperCase();

  if (avatarUrl) {
    return (
      <div
        className={`${dims} shrink-0 overflow-hidden rounded-[3px]`}
        style={{ border: `1.5px solid ${accentHex}` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={avatarUrl}
          alt={`@${username}`}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dims} flex shrink-0 items-center justify-center rounded-[3px] font-display font-bold tracking-[-0.02em]`}
      style={{
        backgroundColor: accentHex,
        color: "#FAF6F0",
        border: `1.5px solid ${accentHex}`,
      }}
    >
      {initials}
    </div>
  );
}
