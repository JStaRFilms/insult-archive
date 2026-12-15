import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ALL_TRIGGER_CATEGORIES } from "@/data/types";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { sanitizeAndScrubText, type RedactionSummary } from "@/lib/dossier-schema";
import { setExhibitArchived, updateUserExhibit } from "@/lib/dossier-store";

export const dynamic = "force-dynamic";

const PatchExhibitSchema = z.strictObject({
  quote: z.string().min(3).max(1000).optional(),
  whatHappened: z.string().min(3).max(400).optional(),
  model: z.string().min(1).max(60).optional(),
  provider: z.string().min(1).max(40).optional(),
  severity: z.enum(["nuclear", "direct_insult", "roast", "scolding"]).optional(),
  trigger: z.enum(ALL_TRIGGER_CATEGORIES).optional(),
  polarity: z.enum(["rage", "polite"]).optional(),
  projectArea: z.string().min(1).max(48).optional(),
  terms: z.array(z.string().max(32)).max(8).optional(),
  archived: z.boolean().optional(),
});

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Sign in to edit an exhibit." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = PatchExhibitSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue.path.join(".");
    return NextResponse.json({ error: field ? `${field}: ${issue.message}` : issue.message }, { status: 400 });
  }
  if (Object.keys(parsed.data).length === 0) {
    return NextResponse.json({ error: "Provide at least one field to update." }, { status: 400 });
  }

  const { archived, ...patch } = parsed.data;
  const redactions: RedactionSummary = {
    secrets: 0,
    emails: 0,
    phones: 0,
    paths: 0,
    htmlStripped: 0,
    total: 0,
  };
  for (const [field, min, max] of [
    ["quote", 3, 800],
    ["whatHappened", 3, 320],
    ["model", 1, 55],
    ["provider", 1, 35],
    ["projectArea", 1, 45],
  ] as const) {
    const raw = patch[field];
    if (raw === undefined) continue;
    const clean = sanitizeAndScrubText(raw, max, redactions);
    if (clean.length < min) {
      return NextResponse.json({ error: `${field} is too short after sanitization.` }, { status: 400 });
    }
    patch[field] = clean;
  }
  if (patch.terms) {
    const terms = patch.terms
      .map((term) => sanitizeAndScrubText(term, 28, redactions).toLowerCase())
      .filter((term) => term.length >= 2);
    patch.terms = [...new Set(terms)].slice(0, 6);
  }

  const { id: exhibitId } = await context.params;
  const identity = { userId: user.id, exhibitId };
  const result = archived === undefined
    ? await updateUserExhibit({ ...identity, patch })
    : await setExhibitArchived({ ...identity, archived }, patch);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ ok: true, exhibit: result.exhibit, redactions });
}
