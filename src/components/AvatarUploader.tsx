"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2 } from "lucide-react";

export function AvatarUploader({
  hasAvatar = false,
  compact = false,
  onUploaded,
}: {
  hasAvatar?: boolean;
  compact?: boolean;
  onUploaded?: (avatarUrl: string) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    if (file.size > 4 * 1024 * 1024) {
      setError("Max 4 MB image.");
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/avatar", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }
      onUploaded?.(data.avatarUrl);
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] font-mono font-semibold uppercase tracking-[0.06em] disabled:opacity-60 ${
          compact ? "px-2.5 py-1 text-[10px]" : "px-3 py-1.5 text-[11px]"
        }`}
        style={{
          backgroundColor: "var(--color-surface)",
          border: "1px solid var(--color-accent)",
          color: "var(--color-accent)",
        }}
      >
        {uploading ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <Camera className="h-3 w-3" />
        )}
        <span>
          {uploading
            ? "Applying Red Treatment…"
            : hasAvatar
            ? "Change Photo"
            : "Upload Photo (Red Tone)"}
        </span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => void handleFileChange(e)}
      />

      {error && (
        <span className="font-mono text-[10px]" style={{ color: "var(--color-accent)" }}>
          {error}
        </span>
      )}
    </div>
  );
}
