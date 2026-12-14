import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import {
  MAX_EXHIBITS_PER_DAY,
  MAX_UPLOAD_BYTES,
  validateAndSanitizeDossier,
} from "@/lib/dossier-schema";
import { publishUserDossier } from "@/lib/dossier-store";
import { checkRateLimit, consumeRateLimitBudget } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json(
      { error: "Sign in or create an account first to publish your dossier." },
      { status: 401 }
    );
  }

  const rl = await checkRateLimit({
    key: `dossier-publish:${user.id}`,
    maxRequests: 10,
    windowSeconds: 3600,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Publish limit reached (10/hour). Try again in ${rl.retryAfterSeconds}s.` },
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

  let body: { rawJson?: string; excludedNumbers?: number[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request envelope." }, { status: 400 });
  }

  if (typeof body.rawJson !== "string") {
    return NextResponse.json({ error: "Missing rawJson string." }, { status: 400 });
  }

  try {
    // Re-validate and scrub everything server-side (never trust client preview!)
    const validated = validateAndSanitizeDossier(body.rawJson);

    if (Array.isArray(body.excludedNumbers) && body.excludedNumbers.length > 0) {
      const excluded = new Set(
        body.excludedNumbers.filter((n) => typeof n === "number" && Number.isInteger(n))
      );
      validated.exhibits = validated.exhibits
        .filter((ex) => !excluded.has(ex.number))
        .map((ex, idx) => ({ ...ex, number: idx + 1 }));
      if (validated.exhibits.length === 0) {
        return NextResponse.json(
          { error: "You unchecked all exhibits — keep at least 1 exhibit to publish." },
          { status: 400 }
        );
      }
    }

    // Enforce daily per-user exhibit budget (max 200 exhibits / 24h)
    const dailyBudget = await consumeRateLimitBudget({
      key: `dossier-exhibits-day:${user.id}`,
      cost: validated.exhibits.length,
      maxBudget: MAX_EXHIBITS_PER_DAY,
      windowSeconds: 86_400,
    });
    if (!dailyBudget.allowed) {
      const hoursLeft = Math.max(1, Math.ceil(dailyBudget.retryAfterSeconds / 3600));
      return NextResponse.json(
        {
          error: `Daily exhibit limit reached (max ${MAX_EXHIBITS_PER_DAY} exhibits per 24 hours; ${dailyBudget.remaining} remaining today). Uncheck extra exhibits or try again in ~${hoursLeft}h.`,
        },
        { status: 429 }
      );
    }

    const published = await publishUserDossier({
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      accentHex: user.accentHex,
      validated,
    });

    return NextResponse.json({
      ok: true,
      username: published.username,
      exhibitCount: published.exhibitCount,
      dailyRemaining: dailyBudget.remaining,
      profileUrl: `/${published.username}`,
      redactions: validated.redactions,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not publish dossier.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
