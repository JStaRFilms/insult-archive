import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { ARCHIVE_ANALYTICS } from "@/data/archive";
import { getExhibitByIdAny } from "@/lib/dossier-store";

export const dynamic = "force-dynamic";

function friendlyComputer(c: string): string {
  if (c === "JOHNSAX") return "WINDOWS DESKTOP";
  if (c === "vmi3718003") return "CLOUD PC";
  if (c === "MSI") return "MSI LAPTOP";
  return (c || "WORKSTATION").toUpperCase();
}

function severityLabel(sev: string): string {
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

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const exhibit = await getExhibitByIdAny(id);

  if (!exhibit) {
    return new Response("Exhibit not found", { status: 404 });
  }

  const authorUsername = exhibit.username || "john";
  const format = req.nextUrl.searchParams.get("format") === "story" ? "story" : "landscape";
  const download = req.nextUrl.searchParams.get("download") === "1";

  const width = format === "story" ? 1080 : 1200;
  const height = format === "story" ? 1350 : 630;
  const isStory = format === "story";

  const displayQuote =
    exhibit.quote.length > (isStory ? 340 : 255)
      ? `${exhibit.quote.slice(0, isStory ? 337 : 252).trimEnd()}…`
      : exhibit.quote;

  const quoteFontSize =
    displayQuote.length > 210
      ? isStory ? 40 : 32
      : displayQuote.length > 130
      ? isStory ? 48 : 38
      : isStory ? 58 : 46;

  const bars = makeBars(exhibit.id, isStory ? 22 : 24);
  const exhibitNo = String(exhibit.number).padStart(3, "0");
  const permalink = `${ARCHIVE_ANALYTICS.siteDomain}/exhibit/${exhibit.id}`;

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#E8E4DC",
          padding: isStory ? "56px" : "36px",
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
            backgroundColor: "#F3F0EA",
            border: "3px solid #C22B24",
            padding: isStory ? "52px" : "40px 44px",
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
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "2px solid #C9B9AE",
                paddingBottom: "18px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div
                  style={{
                    backgroundColor: "#C22B24",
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
                    backgroundColor: "#F2DCD8",
                    color: "#C22B24",
                    border: "1.5px solid #C22B24",
                    fontSize: isStory ? "20px" : "16px",
                    fontWeight: 700,
                    padding: "6px 14px",
                    letterSpacing: "1.5px",
                  }}
                >
                  {severityLabel(exhibit.severity)}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#1C1715",
                  color: "#FAF6F0",
                  fontSize: isStory ? "20px" : "16px",
                  fontWeight: 700,
                  padding: "6px 14px",
                  letterSpacing: "1.5px",
                }}
              >
                {`ACCUSED: ${exhibit.model.toUpperCase()}`}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: isStory ? "19px" : "15px",
                color: "#6D5C54",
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
              gap: isStory ? "32px" : "20px",
              marginTop: "12px",
              marginBottom: "12px",
            }}
          >
            <div
              style={{
                fontSize: `${quoteFontSize}px`,
                fontWeight: 700,
                lineHeight: 1.22,
                color: "#1C1715",
                letterSpacing: "-0.02em",
              }}
            >
              {`“${displayQuote}”`}
            </div>

            <div
              style={{
                display: "flex",
                borderLeft: "5px solid #C22B24",
                paddingLeft: "20px",
                fontSize: isStory ? "24px" : "19px",
                lineHeight: 1.4,
                color: "#6D5C54",
              }}
            >
              {`WHAT HAPPENED: ${exhibit.whatHappened}`}
            </div>
          </div>

          {/* Footer Permalink + Barcode */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              borderTop: "2px solid #C9B9AE",
              paddingTop: "20px",
              gap: "24px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: isStory ? "22px" : "19px",
                  fontWeight: 700,
                  color: "#C22B24",
                  letterSpacing: "1px",
                }}
              >
                {permalink.toUpperCase()}
              </div>
              <div
                style={{
                  fontSize: isStory ? "15px" : "14px",
                  color: "#6D5C54",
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
    { width, height }
  );

  const headers = new Headers(image.headers);
  headers.set(
    "Cache-Control",
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800"
  );
  if (download) {
    headers.set(
      "Content-Disposition",
      `attachment; filename="insult-${authorUsername}-${exhibitNo}-${format}.png"`
    );
  }
  return new Response(image.body, { status: image.status, headers });
}
