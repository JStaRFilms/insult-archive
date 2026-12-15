import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { ARCHIVE_ANALYTICS } from "@/data/archive";
import type { Severity } from "@/data/types";
import { getExhibitByIdAny } from "@/lib/dossier-store";

export const dynamic = "force-dynamic";

function friendlyComputer(c: string): string {
  if (c === "JOHNSAX") return "WINDOWS DESKTOP";
  if (c === "vmi3718003") return "CLOUD PC";
  if (c === "MSI") return "MSI LAPTOP";
  return (c || "WORKSTATION").toUpperCase();
}

const POLITE_SEVERITY_LABELS: Record<Severity, string> = {
  nuclear: "ON MY KNEES",
  direct_insult: "DOWN BAD",
  roast: "PURE GLAZE",
  scolding: "TOO POLITE",
};

function severityLabel(sev: Severity): string {
  if (sev === "nuclear") return "NUCLEAR OUTBURST";
  if (sev === "direct_insult") return "DIRECT INSULT";
  if (sev === "roast") return "OUTPUT ROAST";
  return "SCOLDING";
}

function makeBars(seed: string, count: number): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const widths = [3, 5, 2, 7, 3, 4, 2, 6];
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    h = Math.imul(h ^ (i + 17), 16777619) >>> 0;
    out.push(widths[h % widths.length]);
  }
  return out;
}

function trimAtWord(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const slice = text.slice(0, maxChars - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > maxChars * 0.65 ? slice.slice(0, lastSpace) : slice;
  return `${cut.trimEnd()}…`;
}

/**
 * Conservatively estimates wrapped line count in Satori for Noto Sans / sans-serif
 * (respecting explicit newlines so multi-line prompts get accurate height).
 */
function estimateWrappedLines(text: string, maxWidthPx: number, fontSizePx: number, isBold: boolean): number {
  const avgCharPx = fontSizePx * (isBold ? 0.48 : 0.45);
  const charsPerLine = Math.max(14, Math.floor(maxWidthPx / avgCharPx));
  const paragraphs = text.split(/\r?\n/);
  let totalLines = 0;

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      totalLines += 0.85;
      continue;
    }
    const words = trimmed.split(/\s+/);
    let currentLen = 0;
    let lines = 1;
    for (const word of words) {
      const wLen = word.length;
      if (currentLen === 0) {
        if (wLen > charsPerLine) {
          lines += Math.floor((wLen - 1) / charsPerLine);
          currentLen = wLen % charsPerLine || charsPerLine;
        } else {
          currentLen = wLen;
        }
      } else if (currentLen + 1 + wLen <= charsPerLine) {
        currentLen += 1 + wLen;
      } else {
        lines += 1;
        if (wLen > charsPerLine) {
          lines += Math.floor((wLen - 1) / charsPerLine);
          currentLen = wLen % charsPerLine || charsPerLine;
        } else {
          currentLen = wLen;
        }
      }
    }
    totalLines += lines;
  }

  return Math.max(1, totalLines);
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const exhibit = await getExhibitByIdAny(id);

  if (!exhibit || exhibit.archived) {
    return new Response("Exhibit not found", { status: 404 });
  }

  const authorUsername = exhibit.username || "john";
  const isPolite = exhibit.polarity === "polite";
  const accent = isPolite ? "#1B4FD8" : "#C22B24";
  const divider = isPolite ? "#B7C4DC" : "#C9B9AE";
  const mutedText = isPolite ? "#4B5B78" : "#6D5C54";
  const format = req.nextUrl.searchParams.get("format") === "story" ? "story" : "landscape";
  const isStory = format === "story";
  const isOgFixed = req.nextUrl.searchParams.get("og") === "1";
  const download = req.nextUrl.searchParams.get("download") === "1";

  const width = isStory ? 1080 : 1200;
  const minHeight = isStory ? 1080 : 630;
  const maxHeight = isStory ? 2600 : 2200;

  // Keep full verbatim prompts on share/download cards (up to 1600 chars).
  // Only compact for strict 1200x630 Open Graph link-preview embeds (?og=1).
  const maxQuoteChars = isOgFixed ? 340 : 1600;
  const displayQuote = trimAtWord(exhibit.quote.trim(), maxQuoteChars);

  const quoteFontSize = isOgFixed
    ? displayQuote.length > 260
      ? 29
      : displayQuote.length > 180
      ? 34
      : displayQuote.length > 110
      ? 40
      : 48
    : isStory
    ? displayQuote.length > 750
      ? 33
      : displayQuote.length > 420
      ? 38
      : displayQuote.length > 200
      ? 46
      : displayQuote.length > 90
      ? 56
      : 66
    : displayQuote.length > 750
    ? 30
    : displayQuote.length > 420
    ? 35
    : displayQuote.length > 220
    ? 40
    : displayQuote.length > 100
    ? 46
    : 54;

  const whatFontSize = isStory ? 24 : 20;
  const outerPad = isStory ? 44 : 32;
  const innerPadX = isStory ? 46 : 42;
  const innerPadY = isStory ? 42 : 36;
  const innerContentWidth = width - outerPad * 2 - innerPadX * 2 - 6;

  const quoteLines = estimateWrappedLines(`“${displayQuote}”`, innerContentWidth, quoteFontSize, true);
  const whatText = `${isPolite ? "WHY I GLAZED" : "WHAT HAPPENED"}: ${exhibit.whatHappened}`;
  const whatLines = estimateWrappedLines(whatText, innerContentWidth - 26, whatFontSize, false);

  const quoteLineHeight = 1.24;
  const whatLineHeight = 1.4;

  const headerBlockPx = isStory ? 108 : 94;
  const footerBlockPx = isStory ? 84 : 74;
  const centerMarginsAndGapPx = isStory ? 88 : 66;
  const quoteBlockPx = Math.ceil(quoteLines * quoteFontSize * quoteLineHeight);
  const whatBlockPx = Math.ceil(whatLines * whatFontSize * whatLineHeight);

  const computedHeight =
    outerPad * 2 +
    innerPadY * 2 +
    headerBlockPx +
    centerMarginsAndGapPx +
    quoteBlockPx +
    whatBlockPx +
    footerBlockPx;

  const height = isOgFixed
    ? 630
    : Math.min(maxHeight, Math.max(minHeight, Math.ceil(computedHeight / 10) * 10));

  const bars = makeBars(exhibit.id, isStory ? 22 : 24);
  const exhibitNo = String(exhibit.number).padStart(3, "0");
  const permalink = `${ARCHIVE_ANALYTICS.siteDomain}/exhibit/${exhibit.id}`;

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: isPolite ? "#E4E9F2" : "#E8E4DC",
          padding: `${outerPad}px`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          fontFamily: "sans-serif",
          color: "#1C1715",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: isPolite ? "#F1F4FA" : "#F3F0EA",
            border: `3px solid ${accent}`,
            padding: `${innerPadY}px ${innerPadX}px`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Top Dossier Header */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: `2px solid ${divider}`,
                paddingBottom: "18px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div
                  style={{
                    display: "flex",
                    backgroundColor: accent,
                    color: "#FAF6F0",
                    fontSize: isStory ? "22px" : "18px",
                    fontWeight: 700,
                    padding: "6px 14px",
                    letterSpacing: "2px",
                  }}
                >
                  {`@${authorUsername.toUpperCase()} · #${exhibitNo}`}
                </div>
                <div
                  style={{
                    display: "flex",
                    backgroundColor: isPolite ? "#DCE6FA" : "#F2DCD8",
                    color: accent,
                    border: `1.5px solid ${accent}`,
                    fontSize: isStory ? "20px" : "16px",
                    fontWeight: 700,
                    padding: "6px 14px",
                    letterSpacing: "1.5px",
                  }}
                >
                  {isPolite ? POLITE_SEVERITY_LABELS[exhibit.severity] : severityLabel(exhibit.severity)}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  backgroundColor: "#1C1715",
                  color: "#FAF6F0",
                  fontSize: isStory ? "20px" : "16px",
                  fontWeight: 700,
                  padding: "6px 14px",
                  letterSpacing: "1.5px",
                }}
              >
                {`${isPolite ? "PRAISED" : "ACCUSED"}: ${exhibit.model.toUpperCase()}`}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: isStory ? "19px" : "15px",
                color: mutedText,
                letterSpacing: "1.5px",
                textTransform: "uppercase",
              }}
            >
              <span>{`${friendlyComputer(exhibit.computer)} · ${exhibit.source} · ${exhibit.projectArea}`}</span>
              <span>{`${exhibit.dateLabel} · ${exhibit.timeWatLabel}`}</span>
            </div>
          </div>

          {/* Center Verbatim Quote */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: isStory ? "32px" : "24px",
              marginTop: isStory ? "24px" : "18px",
              marginBottom: isStory ? "24px" : "18px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: `${quoteFontSize}px`,
                fontWeight: 700,
                lineHeight: quoteLineHeight,
                color: "#1C1715",
                letterSpacing: "-0.02em",
                whiteSpace: "pre-wrap",
              }}
            >
              {`“${displayQuote}”`}
            </div>

            <div
              style={{
                display: "flex",
                borderLeft: `5px solid ${accent}`,
                paddingLeft: "20px",
                fontSize: `${whatFontSize}px`,
                lineHeight: whatLineHeight,
                color: mutedText,
              }}
            >
              {whatText}
            </div>
          </div>

          {/* Footer Permalink + Barcode */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              borderTop: `2px solid ${divider}`,
              paddingTop: "20px",
              gap: "24px",
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  fontSize: isStory ? "22px" : "19px",
                  fontWeight: 700,
                  color: accent,
                  letterSpacing: "1px",
                }}
              >
                {permalink.toUpperCase()}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: isStory ? "15px" : "14px",
                  color: mutedText,
                  letterSpacing: "0.8px",
                }}
              >
                {`MORE AT ${ARCHIVE_ANALYTICS.siteDomain.toUpperCase()}/${authorUsername.toUpperCase()} · DROP YOUR OWN DOSSIER`}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "stretch",
                gap: "3px",
                height: isStory ? "44px" : "40px",
                flexShrink: 0,
              }}
            >
              {bars.map((w, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    width: `${w}px`,
                    height: "100%",
                    backgroundColor: accent,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    { width, height }
  );

  const headers = new Headers(image.headers);
  // Recheck visibility and content after an owner archives or edits the exhibit.
  headers.set("Cache-Control", "no-store");
  if (download) {
    headers.set(
      "Content-Disposition",
      `attachment; filename="insult-${authorUsername}-${exhibitNo}-${format}.png"`
    );
  }
  return new Response(image.body, { status: image.status, headers });
}
