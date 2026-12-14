import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { ARCHIVE_ANALYTICS } from "@/data/archive";

export const alt = "The AI Insult Dossier — Every Time an AI Model Got Cooked";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const BARS = [4, 2, 6, 3, 2, 5, 3, 7, 2, 4, 3, 6, 2, 5, 4, 2, 7, 3, 2, 5, 4, 3, 6, 2];

function loadPortraitDataUrl(): string | null {
  try {
    const filePath = path.join(process.cwd(), "public", "jstar-duotone.jpg");
    const buf = fs.readFileSync(filePath);
    return `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export default function OpenGraphImage() {
  const topModel = ARCHIVE_ANALYTICS.byModel[0];
  const portraitSrc = loadPortraitDataUrl();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#E8E4DC",
          padding: "32px",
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
            border: "3px solid #C22B24",
            padding: "36px 44px",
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
              paddingBottom: "16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  display: "flex",
                  backgroundColor: "#C22B24",
                  color: "#FAF6F0",
                  fontSize: "17px",
                  fontWeight: 700,
                  padding: "6px 14px",
                  letterSpacing: "2px",
                }}
              >
                2026 PUBLIC ARCHIVE
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "17px",
                  fontWeight: 700,
                  color: "#C22B24",
                  letterSpacing: "1.5px",
                }}
              >
                INSULT.JSTARSTUDIOS.COM
              </div>
            </div>

            <div
              style={{
                display: "flex",
                backgroundColor: "#1C1715",
                color: "#FAF6F0",
                fontSize: "15px",
                fontWeight: 700,
                padding: "6px 14px",
                letterSpacing: "1.5px",
              }}
            >
              NO LOGIN · ANONYMOUS COMMENTS
            </div>
          </div>

          {/* Center Split: Duotone Portrait Plate + Editorial Pitch */}
          <div style={{ display: "flex", gap: "36px", alignItems: "center" }}>
            {/* Duotone Portrait Press-Pass Plate */}
            <div
              style={{
                width: "268px",
                backgroundColor: "#C22B24",
                border: "2px solid #C22B24",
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
                  letterSpacing: "1.5px",
                }}
              >
                <span>SUBJECT · JSTAR</span>
                <span>#2026</span>
              </div>

              {portraitSrc ? (
                <div style={{ display: "flex", width: "264px", height: "238px", overflow: "hidden" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={portraitSrc}
                    alt="JStar"
                    width={264}
                    height={264}
                    style={{ width: "264px", height: "264px", objectFit: "cover" }}
                  />
                </div>
              ) : null}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 14px",
                }}
              >
                <div style={{ display: "flex", fontSize: "48px", fontWeight: 700, lineHeight: 1 }}>
                  {String(ARCHIVE_ANALYTICS.totals.totalAngryEvents)}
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
                  <span>AUDITED OUTBURSTS</span>
                  <span>{`${ARCHIVE_ANALYTICS.totals.directInsultCount} DIRECT INSULTS`}</span>
                </div>
              </div>
            </div>

            {/* Right Title + Highlights */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                flex: 1,
                gap: "18px",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div
                  style={{
                    display: "flex",
                    fontSize: "62px",
                    fontWeight: 700,
                    color: "#C22B24",
                    lineHeight: 1.02,
                    letterSpacing: "-0.03em",
                  }}
                >
                  The AI Insult Dossier.
                </div>
                <div style={{ display: "flex", fontSize: "22px", lineHeight: 1.4, color: "#1C1715" }}>
                  Every verified time an AI model got cooked in 2026. Scroll the receipts, vote the
                  verdict, comment anonymously, and export PNG cards.
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "18px",
                  fontSize: "16px",
                  color: "#6D5C54",
                  borderTop: "2px solid #C9B9AE",
                  paddingTop: "14px",
                }}
              >
                <span>{`MOST COOKED: ${topModel.model.toUpperCase()} (${topModel.angryCount})`}</span>
                <span>·</span>
                <span>PEAK RAGE: 7 PM WAT</span>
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
              paddingTop: "16px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "16px",
                fontWeight: 700,
                color: "#6D5C54",
                letterSpacing: "1px",
              }}
            >
              90 EXHIBITS PUBLISHED · VOTE DESERVED / COOKED · DOWNLOAD PNG RECEIPTS
            </div>
            <div style={{ display: "flex", alignItems: "stretch", gap: "3px", height: "34px" }}>
              {BARS.map((w, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    width: `${w}px`,
                    height: "100%",
                    backgroundColor: "#C22B24",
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
