import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ALL_TRIGGER_CATEGORIES } from "@/data/types";
import { getCurrentUserFromRequest } from "@/lib/auth";
import {
  MAX_EXHIBITS_PER_DAY,
  type RedactionSummary,
  sanitizeAndScrubText,
} from "@/lib/dossier-schema";
import { appendManualExhibit } from "@/lib/dossier-store";
import { consumeRateLimitBudget } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const ManualExhibitSchema = z.object({
  // Mandatory fields
  quote: z.string().min(3, "Quote must be at least 3 characters.").max(1000),
  model: z.string().min(1, "AI model name is required.").max(60),
  whatHappened: z.string().min(3, "Tell us briefly what happened (min 3 chars).").max(400),

  // Optional fields
  severity: z.enum(["nuclear", "direct_insult", "roast", "scolding"]).optional().default("roast"),
  polarity: z.enum(["rage", "polite"]).optional().default("rage"),
  trigger: z.string().max(80).optional(),
  provider: z.string().max(40).optional(),
  source: z.string().max(40).optional(),
  computer: z.string().max(32).optional(),
  projectArea: z.string().max(48).optional(),
  terms: z.array(z.string().max(32)).max(8).optional().default([]),
  inputStyle: z.enum(["typed", "voice"]).optional().default("typed"),
});

const MONTH_SHORT = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

function guessProvider(model: string): string {
  const m = model.toLowerCase();
  if (m.includes("claude") || m.includes("opus") || m.includes("sonnet") || m.includes("fable")) {
    return "Anthropic";
  }
  if (
    m.includes("gpt") ||
    m.includes("astra") ||
    m.includes("sol") ||
    m.includes("codex") ||
    m.includes("o1") ||
    m.includes("o3") ||
    m.includes("o4")
  ) {
    return "OpenAI";
  }
  if (m.includes("gemini") || m.includes("neon")) return "Google";
  if (m.includes("grok")) return "xAI";
  if (m.includes("deepseek")) return "DeepSeek";
  if (m.includes("llama")) return "Meta";
  return "Other";
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json(
      { error: "Sign in or create a @username first to post an exhibit." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = ManualExhibitSchema.safeParse(body);
  if (!parsed.success) {
    const msg = parsed.error.issues
      .slice(0, 3)
      .map((i) => `${i.path.join(".") || "field"}: ${i.message}`)
      .join(" | ");
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const redactions: RedactionSummary = {
    secrets: 0,
    emails: 0,
    phones: 0,
    paths: 0,
    htmlStripped: 0,
    total: 0,
  };

  const d = parsed.data;
  const quote = sanitizeAndScrubText(d.quote, 800, redactions);
  const whatHappened = sanitizeAndScrubText(d.whatHappened, 320, redactions);
  const model = sanitizeAndScrubText(d.model, 55, redactions);

  if (quote.length < 3 || whatHappened.length < 3 || model.length < 1) {
    return NextResponse.json(
      { error: "Mandatory fields became empty after security sanitization." },
      { status: 400 }
    );
  }

  const dailyBudget = await consumeRateLimitBudget({
    key: `dossier-exhibits-day:${user.id}`,
    cost: 1,
    maxBudget: MAX_EXHIBITS_PER_DAY,
    windowSeconds: 86_400,
  });
  if (!dailyBudget.allowed) {
    const hoursLeft = Math.max(1, Math.ceil(dailyBudget.retryAfterSeconds / 3600));
    return NextResponse.json(
      {
        error: `Daily limit reached (max ${MAX_EXHIBITS_PER_DAY} exhibits / 24h). Try again in ~${hoursLeft}h.`,
      },
      { status: 429 }
    );
  }

  const trigger = ALL_TRIGGER_CATEGORIES.find((category) => category === d.trigger?.trim()) ??
    (d.polarity === "polite" ? "Desperate Begging & Pleading" : "Shortcuts & Broken Promises");

  const provider =
    sanitizeAndScrubText(d.provider || "", 35, redactions) || guessProvider(model);
  const source =
    sanitizeAndScrubText(d.source || "", 35, redactions) || "Manual Entry";
  const computer =
    sanitizeAndScrubText(d.computer || "", 28, redactions) || "My Device";
  const projectArea =
    sanitizeAndScrubText(d.projectArea || "", 45, redactions) || "General";
  const terms = Array.from(
    new Set(
      (d.terms || [])
        .map((t) => sanitizeAndScrubText(t, 28, redactions).toLowerCase())
        .filter((t) => t.length >= 2)
    )
  ).slice(0, 6);

  const now = new Date();
  const dateLabel = `${String(now.getUTCDate()).padStart(2, "0")} ${
    MONTH_SHORT[now.getUTCMonth()] || "JAN"
  } ${now.getUTCFullYear()}`;
  const hourWat = now.getUTCHours();
  const timeWatLabel = `${String(hourWat).padStart(2, "0")}:${String(
    now.getUTCMinutes()
  ).padStart(2, "0")} UTC`;

  const created = await appendManualExhibit({
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    accentHex: user.accentHex,
    exhibit: {
      computer,
      source,
      creationSource: "web",
      timestampUtc: now.toISOString(),
      dateLabel,
      timeWatLabel,
      hourWat,
      model,
      provider,
      projectArea,
      severity: d.severity,
      polarity: d.polarity,
      trigger,
      terms,
      quote,
      whatHappened,
      inputStyle: d.inputStyle,
      featured: d.severity === "nuclear",
    },
  });

  return NextResponse.json(
    {
      ok: true,
      id: created.id,
      number: created.number,
      exhibitUrl: `/exhibit/${created.id}`,
      profileUrl: `/${created.username}`,
      dailyRemaining: dailyBudget.remaining,
      redactions,
    },
    { status: 201 }
  );
}
