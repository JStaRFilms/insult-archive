import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getSql } from "@/lib/db";
import { getUserDossier } from "@/lib/dossier-store";
import { getLocalAvatar } from "@/lib/duotone";

export const dynamic = "force-dynamic";

export const alt = "User Dossier — The AI Insult Dossier";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const BARS = [4, 2, 6, 3, 2, 5, 3, 7, 2, 4, 3, 6, 2, 5, 4, 2, 7, 3, 2, 5, 4, 3, 6, 2];

async function loadUserAvatarDataUrl(username: string, avatarUrl: string | null): Promise<string | null> {
  if (avatarUrl === "/jstar-duotone.jpg") {
    try {
      const buf = fs.readFileSync(path.join(process.cwd(), "public", "jstar-duotone.jpg"));
      return `data:image/jpeg;base64,${buf.toString("base64")}`;
    } catch {
      return null;
    }
  }

  try {
    const sql = await getSql();
    if (sql) {
      const rows = await sql`
        SELECT avatar_data FROM users WHERE username = ${username} LIMIT 1
      `;
      const b64 = rows[0]?.avatar_data as string | null | undefined;
      if (b64) return `data:image/jpeg;base64,${b64}`;
    } else {
      const localB64 = getLocalAvatar(username);
      if (localB64) return `data:image/jpeg;base64,${localB64}`;
    }
  } catch {
    // fallback to monogram plate
  }

  return null;
}

export default async function UserOpenGraphImage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const clean = username.trim().toLowerCase();
  const bundle = await getUserDossier(clean);

  const displayUsername = bundle?.user.username || clean || "user";
  const displayName = bundle?.user.displayName || displayUsername;
  const accent = bundle?.user.accentHex || "#C22B24";
  const rageHits = bundle?.user.totalAngryEvents || 0;
  const politeHits = bundle?.user.politeCount || 0;
  const exhibitCount = bundle?.user.exhibitCount || 0;
  const topModel = bundle?.user.topModel || null;
  const bio =
    bundle?.user.bio ||
    `Public AI Insult & Polite Dossier for @${displayUsername}. Vote verdicts, drop comments, and export PNG receipts.`;
  const shortBio = bio.length > 155 ? `${bio.slice(0, 152).trimEnd()}…` : bio;
  const initials = displayName.replace(/^@/, "").slice(0, 2).toUpperCase();
  const portraitSrc = bundle
    ? await loadUserAvatarDataUrl(displayUsername, bundle.user.avatarUrl)
    : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#E8E4DC",
          padding: "28px",
          display: "flex",
          fontFamily: "sans-serif",
          color: "#1C1715",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: "#F3F0EA",
            border: `3px solid ${accent}`,
            padding: "34px 40px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Top Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: "2px solid #C9B9AE",
              paddingBottom: "14px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  display: "flex",
                  backgroundColor: accent,
                  color: "#FAF6F0",
                  fontSize: "16px",
                  fontWeight: 700,
                  padding: "6px 14px",
                  letterSpacing: "1.6px",
                }}
              >
                {`@${displayUsername.toUpperCase()} · DOSSIER`}
              </div>
              {politeHits > 0 ? (
                <div
                  style={{
                    display: "flex",
                    backgroundColor: "#1B4FD8",
                    color: "#F7FAFF",
                    fontSize: "15px",
                    fontWeight: 700,
                    padding: "6px 12px",
                    letterSpacing: "1.4px",
                  }}
                >
                  {`+${politeHits} BLUE SIDE`}
                </div>
              ) : null}
            </div>

            <div
              style={{
                display: "flex",
                fontSize: "16px",
                fontWeight: 700,
                color: "#6D5C54",
                letterSpacing: "1.4px",
              }}
            >
              {`INSULT.JSTARSTUDIOS.COM/${displayUsername.toUpperCase()}`}
            </div>
          </div>

          {/* Center Split: User Press-Pass Plate + Bio & Stats */}
          <div style={{ display: "flex", gap: "36px", alignItems: "center" }}>
            <div
              style={{
                width: "268px",
                backgroundColor: accent,
                border: `2px solid ${accent}`,
                color: "#FAF6F0",
                display: "flex",
                flexDirection: "column",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "8px 12px",
                  fontSize: "13px",
                  fontWeight: 700,
                  letterSpacing: "1.4px",
                }}
              >
                <span>{`SUBJECT · @${displayUsername.toUpperCase()}`}</span>
              </div>

              {portraitSrc ? (
                <div style={{ display: "flex", width: "264px", height: "238px", overflow: "hidden" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={portraitSrc}
                    alt={`@${displayUsername}`}
                    width={264}
                    height={264}
                    style={{ width: "264px", height: "264px", objectFit: "cover" }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    width: "264px",
                    height: "238px",
                    backgroundColor: "#1C1715",
                    color: "#FAF6F0",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "92px",
                    fontWeight: 700,
                    letterSpacing: "-0.04em",
                  }}
                >
                  {initials}
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 14px",
                }}
              >
                <div style={{ display: "flex", fontSize: "44px", fontWeight: 700, lineHeight: 1 }}>
                  {String(rageHits)}
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    fontSize: "12px",
                    lineHeight: 1.35,
                  }}
                >
                  <span>AUDITED HITS</span>
                  <span>{`${exhibitCount} EXHIBITS`}</span>
                </div>
              </div>
            </div>

            {/* Right Identity & Stats */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                flex: 1,
                gap: "18px",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div
                  style={{
                    display: "flex",
                    fontSize: "58px",
                    fontWeight: 700,
                    color: accent,
                    lineHeight: 1.02,
                    letterSpacing: "-0.03em",
                  }}
                >
                  {`@${displayUsername}'s Dossier.`}
                </div>
                <div style={{ display: "flex", fontSize: "22px", lineHeight: 1.4, color: "#1C1715" }}>
                  {shortBio}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "#6D5C54",
                  borderTop: "2px solid #C9B9AE",
                  paddingTop: "14px",
                }}
              >
                <span>{topModel ? `TOP TARGET: ${topModel.toUpperCase()}` : "THE AI INSULT DOSSIER"}</span>
                {politeHits > 0 ? <span style={{ color: "#C9B9AE" }}>•</span> : null}
                {politeHits > 0 ? (
                  <span style={{ color: "#1B4FD8" }}>{`${politeHits} BLUE SIDE RECEIPTS`}</span>
                ) : null}
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              borderTop: "2px solid #C9B9AE",
              paddingTop: "14px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "15px",
                fontWeight: 700,
                color: "#6D5C54",
                letterSpacing: "1px",
              }}
            >
              VOTE VERDICTS · DROP COMMENTS · UPLOAD YOUR OWN AI ROASTS AT INSULT.JSTARSTUDIOS.COM
            </div>
            <div style={{ display: "flex", alignItems: "stretch", gap: "3px", height: "30px" }}>
              {BARS.map((w, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    width: `${w}px`,
                    height: "100%",
                    backgroundColor: politeHits > 0 && i >= BARS.length / 2 ? "#1B4FD8" : accent,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
