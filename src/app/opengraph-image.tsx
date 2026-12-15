import { ImageResponse } from "next/og";
import { getGlobalFeedData } from "@/lib/dossier-store";

export const dynamic = "force-dynamic";

export const alt = "The AI Insult Dossier — Red Side Roasts & Blue Side Begging at AI Models";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const BARS = [4, 2, 6, 3, 2, 5, 3, 7, 2, 4, 3, 6, 2, 5, 4, 2, 7, 3, 2, 5, 4, 3, 6, 2];

export default async function OpenGraphImage() {
  let dossiersCount = 1;
  let exhibitsCount = 110;
  let auditedOutbursts = 536;
  let politeCount = 20;

  try {
    const data = await getGlobalFeedData();
    dossiersCount = Math.max(1, data.platformTotals.dossiersCount);
    exhibitsCount = Math.max(1, data.platformTotals.exhibitsCount);
    auditedOutbursts = Math.max(1, data.platformTotals.auditedOutbursts);
    politeCount = data.platformTotals.politeCount || 0;
  } catch {
    // Graceful static fallback if DB is transiently unreachable
  }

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
            border: "3px solid #1C1715",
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
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div
                style={{
                  display: "flex",
                  backgroundColor: "#C22B24",
                  color: "#FAF6F0",
                  fontSize: "15px",
                  fontWeight: 700,
                  padding: "6px 12px",
                  letterSpacing: "1.6px",
                }}
              >
                RED SIDE · RAGE
              </div>
              <div
                style={{
                  display: "flex",
                  backgroundColor: "#1B4FD8",
                  color: "#F7FAFF",
                  fontSize: "15px",
                  fontWeight: 700,
                  padding: "6px 12px",
                  letterSpacing: "1.6px",
                }}
              >
                BLUE SIDE · BEGGING
              </div>
            </div>

            <div
              style={{
                display: "flex",
                fontSize: "16px",
                fontWeight: 700,
                color: "#1C1715",
                letterSpacing: "1.5px",
              }}
            >
              INSULT.JSTARSTUDIOS.COM
            </div>
          </div>

          {/* Center Split: Left Multi-User Pitch + Right Dual Red/Blue Receipt Stack */}
          <div style={{ display: "flex", gap: "34px", alignItems: "center" }}>
            {/* Left Pitch Column */}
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
                    flexDirection: "column",
                    fontSize: "58px",
                    fontWeight: 700,
                    lineHeight: 1.02,
                    letterSpacing: "-0.03em",
                  }}
                >
                  <span style={{ color: "#1C1715" }}>The AI Insult</span>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <span style={{ color: "#C22B24" }}>Dossier.</span>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    fontSize: "21px",
                    lineHeight: 1.38,
                    color: "#4B3F39",
                  }}
                >
                  Public social feed of developers cooking — or abnormally begging — their AI
                  models. Claim your /username and drop yours.
                </div>
              </div>

              {/* Live Platform Stats Strip */}
              <div
                style={{
                  display: "flex",
                  gap: "16px",
                  borderTop: "2px solid #C9B9AE",
                  paddingTop: "14px",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "28px", fontWeight: 700, color: "#C22B24", lineHeight: 1 }}>
                    {auditedOutbursts.toLocaleString()}
                  </span>
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "#6D5C54", letterSpacing: "1px" }}>
                    ROASTS AUDITED
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    width: "2px",
                    backgroundColor: "#C9B9AE",
                  }}
                />

                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "28px", fontWeight: 700, color: "#1B4FD8", lineHeight: 1 }}>
                    {String(politeCount)}
                  </span>
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "#4E5E7A", letterSpacing: "1px" }}>
                    BLUE SIDE RECEIPTS
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    width: "2px",
                    backgroundColor: "#C9B9AE",
                  }}
                />

                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "28px", fontWeight: 700, color: "#1C1715", lineHeight: 1 }}>
                    {String(exhibitsCount)}
                  </span>
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "#6D5C54", letterSpacing: "1px" }}>
                    {`EXHIBITS · ${dossiersCount} ${dossiersCount === 1 ? "USER" : "USERS"}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Dual Showcase: Red Receipt + Blue Receipt */}
            <div
              style={{
                width: "440px",
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                flexShrink: 0,
              }}
            >
              {/* Red Side Mini Receipt */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                  backgroundColor: "#FAF6F0",
                  border: "2.5px solid #C22B24",
                  padding: "16px 18px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "1px",
                  }}
                >
                  <span
                    style={{
                      backgroundColor: "#C22B24",
                      color: "#FAF6F0",
                      padding: "3px 8px",
                    }}
                  >
                    NUCLEAR · RED SIDE
                  </span>
                  <span style={{ color: "#6D5C54" }}>ACCUSED: GPT-6.2 SOL</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: "19px",
                    fontWeight: 700,
                    lineHeight: 1.28,
                    color: "#1C1715",
                  }}
                >
                  “Bro, what the actual hell? I told you to generate them, not hand-code SVGs.”
                </div>
              </div>

              {/* Blue Side Mini Receipt */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                  backgroundColor: "#F1F4FA",
                  border: "2.5px solid #1B4FD8",
                  padding: "16px 18px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "1px",
                  }}
                >
                  <span
                    style={{
                      backgroundColor: "#1B4FD8",
                      color: "#F7FAFF",
                      padding: "3px 8px",
                    }}
                  >
                    DOWN BAD · BLUE SIDE
                  </span>
                  <span style={{ color: "#4E5E7A" }}>GLAZED: GPT-6.2 SOL</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: "19px",
                    fontWeight: 700,
                    lineHeight: 1.28,
                    color: "#121826",
                  }}
                >
                  “yes you may add it sir. please give me the pdf please and please commit.”
                </div>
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
              CLAIM YOUR /USERNAME · IMPORT VIA AI PROMPT OR POST MANUALLY · EXPORT PNG CARDS
            </div>
            <div style={{ display: "flex", alignItems: "stretch", gap: "3px", height: "30px" }}>
              {BARS.map((w, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    width: `${w}px`,
                    height: "100%",
                    backgroundColor: i < BARS.length / 2 ? "#C22B24" : "#1B4FD8",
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
