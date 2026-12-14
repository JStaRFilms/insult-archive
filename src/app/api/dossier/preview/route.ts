import { NextRequest, NextResponse } from "next/server";
import { getClientIpHash } from "@/lib/auth";
import { MAX_UPLOAD_BYTES, validateAndSanitizeDossier } from "@/lib/dossier-schema";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ipHash = getClientIpHash(req);
  const rl = await checkRateLimit({
    key: `dossier-preview:${ipHash}`,
    maxRequests: 40,
    windowSeconds: 900,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Rate limit reached. Try again in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const contentLength = Number(req.headers.get("content-length") || 0);
  if (contentLength > MAX_UPLOAD_BYTES + 32_768) {
    return NextResponse.json(
      { error: "Payload exceeds maximum allowed upload size (1 MB)." },
      { status: 413 }
    );
  }

  let body: { rawJson?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request envelope." }, { status: 400 });
  }

  if (typeof body.rawJson !== "string") {
    return NextResponse.json({ error: "Missing rawJson string." }, { status: 400 });
  }

  try {
    const validated = validateAndSanitizeDossier(body.rawJson);
    return NextResponse.json({
      ok: true,
      bio: validated.bio,
      timezoneLabel: validated.timezoneLabel,
      totals: validated.analytics.totals,
      dateRange: validated.analytics.dateRange,
      topModels: validated.analytics.byModel.slice(0, 6),
      exhibits: validated.exhibits,
      redactions: validated.redactions,
      warnings: validated.warnings,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Validation failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
