import { z } from "zod";
import {
  ALL_TRIGGER_CATEGORIES,
  type Polarity,
  type ArchiveAnalytics,
  type Exhibit,
  type Severity,
  type TriggerCategory,
} from "@/data/types";

export const DOSSIER_SCHEMA_VERSION = "insult-dossier/v1";
export const MAX_UPLOAD_BYTES = 1024 * 1024; // 1 MB hard cap
export const MAX_EXHIBITS_PER_USER = 100;
export const MAX_EXHIBITS_PER_DAY = 200;
const MAX_JSON_DEPTH = 7;

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export interface RedactionSummary {
  secrets: number;
  emails: number;
  phones: number;
  paths: number;
  htmlStripped: number;
  total: number;
}

export interface ValidatedDossierResult {
  bio: string;
  timezoneLabel: string;
  analytics: ArchiveAnalytics;
  exhibits: Array<Omit<Exhibit, "id" | "username" | "authorDisplayName" | "authorAvatarUrl" | "authorAccentHex">>;
  redactions: RedactionSummary;
  warnings: string[];
}

function assertSafeJsonStructure(value: unknown, depth = 0): void {
  if (depth > MAX_JSON_DEPTH) {
    throw new Error("JSON nesting is too deep (max 7 levels).");
  }
  if (Array.isArray(value)) {
    if (value.length > 500) {
      throw new Error("An array in the uploaded JSON exceeds the safety limit (500 items).");
    }
    for (const item of value) {
      assertSafeJsonStructure(item, depth + 1);
    }
    return;
  }
  if (value && typeof value === "object") {
    const keys = Object.keys(value as Record<string, unknown>);
    if (keys.length > 100) {
      throw new Error("An object in the uploaded JSON has too many keys.");
    }
    for (const key of keys) {
      if (FORBIDDEN_KEYS.has(key)) {
        throw new Error(`Forbidden JSON key detected: "${key}".`);
      }
      assertSafeJsonStructure((value as Record<string, unknown>)[key], depth + 1);
    }
  }
}

export function safeParseDossierJson(rawText: string): unknown {
  const bytes = Buffer.byteLength(rawText, "utf8");
  if (bytes === 0) {
    throw new Error("Uploaded JSON is empty.");
  }
  if (bytes > MAX_UPLOAD_BYTES) {
    throw new Error(
      `JSON payload is too large (${Math.round(bytes / 1024)} KB). Maximum allowed is ${Math.round(
        MAX_UPLOAD_BYTES / 1024
      )} KB.`
    );
  }
  const cleaned = rawText.replace(/^\uFEFF/, "").trim();
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid JSON syntax";
    throw new Error(`Invalid JSON syntax: ${msg}`);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Root JSON value must be an object matching insult-dossier/v1.");
  }
  assertSafeJsonStructure(parsed, 0);
  return parsed;
}

// Patterns for leaked credentials, tokens, connection strings, PII & local paths
const SECRET_PATTERNS: RegExp[] = [
  /\bsk-(?:proj-|ant-|live-|test-)?[A-Za-z0-9_-]{18,}\b/g,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g,
  /\bAIza[0-9A-Za-z_-]{30,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\bxox[baprs]-[0-9A-Za-z-]{15,}\b/g,
  /\b(?:Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{16,}\b/gi,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
  /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s"'<>]{8,}/gi,
  /\bhttps?:\/\/[^/\s:@]+:[^/\s@]+@[^\s"'<>]+/gi,
];

const EMAIL_PATTERN = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const PHONE_PATTERN = /(?<!\w)(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}(?!\w)/g;
const LOCAL_PATH_PATTERN =
  /(?:\/Users\/[A-Za-z0-9._-]+|\/home\/[A-Za-z0-9._-]+|[A-Za-z]:\\Users\\[A-Za-z0-9._-]+)/g;
const HTML_TAG_PATTERN = /<\/?[a-zA-Z][^>]*>/g;

export function sanitizeAndScrubText(
  input: string,
  maxLen: number,
  counters: RedactionSummary
): string {
  // Strip control characters (except newlines/tabs -> space) and zero-width spoofing chars
  let text = input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, "")
    .replace(/\r?\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Strip script/style tag blocks and inline HTML tags
  const beforeHtml = text;
  text = text
    .replace(/<(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(HTML_TAG_PATTERN, "")
    .replace(/\b(?:javascript|vbscript|data):/gi, "");
  if (text !== beforeHtml) {
    counters.htmlStripped += 1;
  }

  for (const rx of SECRET_PATTERNS) {
    text = text.replace(rx, () => {
      counters.secrets += 1;
      counters.total += 1;
      return "[redacted-secret]";
    });
  }

  text = text.replace(EMAIL_PATTERN, () => {
    counters.emails += 1;
    counters.total += 1;
    return "[redacted-email]";
  });

  text = text.replace(PHONE_PATTERN, () => {
    counters.phones += 1;
    counters.total += 1;
    return "[redacted-phone]";
  });

  text = text.replace(LOCAL_PATH_PATTERN, () => {
    counters.paths += 1;
    counters.total += 1;
    return "~";
  });

  return text.replace(/\s+/g, " ").trim().slice(0, maxLen);
}

const SeveritySchema = z.enum(["nuclear", "direct_insult", "roast", "scolding"]);

const CreationSourceSchema = z
  .enum(["web", "desktop", "mobile", "cli", "unknown"])
  .optional()
  .default("unknown");

const InputStyleSchema = z.enum(["typed", "voice"]).optional().default("typed");

function normalizeTriggerCategory(raw: string | undefined, polarity: Polarity): TriggerCategory {
  const clean = raw?.trim() || "";
  const exact = ALL_TRIGGER_CATEGORIES.find((category) => category === clean);
  if (exact) return exact;
  if (polarity === "polite") return "Desperate Begging & Pleading";
  const lower = clean.toLowerCase();
  if (lower.includes("slop") || lower.includes("jargon") || lower.includes("copy")) {
    return "UI Slop & Dev Jargon";
  }
  if (lower.includes("autonomy") || lower.includes("hand") || lower.includes("lazy")) {
    return "Autonomy & Hand-Holding";
  }
  if (lower.includes("visual") || lower.includes("ugly") || lower.includes("design") || lower.includes("ui")) {
    return "Ugly/Over-Engineered Visuals";
  }
  if (lower.includes("branch") || lower.includes("overwrite") || lower.includes("compute") || lower.includes("git")) {
    return "Wrong Branch / Wasted Compute / Overwriting";
  }
  if (lower.includes("slow") || lower.includes("stall") || lower.includes("confus") || lower.includes("loop")) {
    return "Slow / Stalled / Confusing";
  }
  return "Shortcuts & Broken Promises";
}

const ExhibitInputSchema = z.object({
  quote: z.string().min(3, "Quote must be at least 3 characters").max(1200),
  whatHappened: z.string().min(3, "whatHappened must be at least 3 characters").max(500),
  model: z.string().min(1).max(60),
  provider: z.string().max(40).optional().default("Other"),
  source: z.string().max(40).optional().default("AI Coding Agent"),
  computer: z.string().max(32).optional().default("Workstation"),
  creationSource: CreationSourceSchema,
  projectArea: z.string().max(50).optional().default("Coding"),
  severity: SeveritySchema.optional().default("roast"),
  polarity: z.enum(["rage", "polite"]).optional().default("rage"),
  trigger: z.string().max(80).optional(),
  terms: z.array(z.string().max(40)).max(10).optional().default([]),
  timestampUtc: z.string().max(40).optional(),
  hourLocal: z.number().int().min(0).max(23).optional(),
  inputStyle: InputStyleSchema,
  featured: z.boolean().optional().default(false),
});

const TotalsSchema = z.object({
  totalHumanMessages: z.number().int().min(0).max(5_000_000).optional(),
  totalThreadsAndSessions: z.number().int().min(0).max(500_000).optional(),
  totalAngryEvents: z.number().int().min(0).max(100_000).optional(),
  directInsultCount: z.number().int().min(0).max(100_000).optional(),
  nuclearCount: z.number().int().min(0).max(50_000).optional(),
  computersScanned: z.number().int().min(1).max(25).optional(),
});

const ModelStatInputSchema = z.object({
  model: z.string().min(1).max(60),
  provider: z.string().max(40).optional().default("Other"),
  angryCount: z.number().int().min(0).max(100_000),
  directInsultCount: z.number().int().min(0).max(100_000).optional().default(0),
  totalMessages: z.number().int().min(0).max(5_000_000).optional().default(0),
  signatureSin: z.string().max(160).optional().default("Caught hallucinating on the job"),
});

const TermStatInputSchema = z.object({
  term: z.string().min(1).max(40),
  count: z.number().int().min(1).max(100_000),
  tier: z.enum(["personal", "roast", "exclamation"]).optional().default("roast"),
});

export const DossierUploadSchema = z.object({
  schemaVersion: z.literal(DOSSIER_SCHEMA_VERSION),
  bio: z.string().max(240).optional().default(""),
  timezoneLabel: z.string().max(12).optional().default("UTC"),
  dateRange: z
    .object({
      first: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "dateRange.first must be YYYY-MM-DD"),
      last: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "dateRange.last must be YYYY-MM-DD"),
    })
    .optional(),
  totals: TotalsSchema.optional(),
  byHour: z.array(z.number().int().min(0).max(50_000)).length(24).optional(),
  byDayOfWeek: z
    .array(
      z.object({
        day: z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
        count: z.number().int().min(0).max(50_000),
      })
    )
    .length(7)
    .optional(),
  byModel: z.array(ModelStatInputSchema).max(25).optional(),
  topTerms: z.array(TermStatInputSchema).max(30).optional(),
  inputStyle: z
    .object({
      typed: z.number().int().min(0).max(100_000),
      voice: z.number().int().min(0).max(100_000),
    })
    .optional(),
  exhibits: z
    .array(ExhibitInputSchema)
    .min(1, "Include at least 1 exhibit in your dossier.")
    .max(MAX_EXHIBITS_PER_USER, `Maximum ${MAX_EXHIBITS_PER_USER} curated exhibits per upload.`),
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

function formatDateAndTime(iso: string, hourOverride?: number, tzLabel = "UTC") {
  const d = new Date(iso);
  const valid = !Number.isNaN(d.getTime()) ? d : new Date();
  const day = String(valid.getUTCDate()).padStart(2, "0");
  const mon = MONTH_SHORT[valid.getUTCMonth()] || "JAN";
  const year = valid.getUTCFullYear();
  const hour = typeof hourOverride === "number" ? hourOverride : valid.getUTCHours();
  const mins = String(valid.getUTCMinutes()).padStart(2, "0");
  return {
    timestampUtc: valid.toISOString(),
    dateLabel: `${day} ${mon} ${year}`,
    timeWatLabel: `${String(hour).padStart(2, "0")}:${mins} ${tzLabel}`,
    hourWat: hour,
    ymd: valid.toISOString().slice(0, 10),
    ym: valid.toISOString().slice(0, 7),
    monLabel: mon,
  };
}

export function validateAndSanitizeDossier(rawText: string): ValidatedDossierResult {
  const parsed = safeParseDossierJson(rawText);
  const result = DossierUploadSchema.safeParse(parsed);

  if (!result.success) {
    const formatted = result.error.issues
      .slice(0, 5)
      .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
      .join(" | ");
    throw new Error(`Schema validation failed — ${formatted}`);
  }

  const data = result.data;
  const redactions: RedactionSummary = {
    secrets: 0,
    emails: 0,
    phones: 0,
    paths: 0,
    htmlStripped: 0,
    total: 0,
  };
  const warnings: string[] = [];

  const tzLabel =
    sanitizeAndScrubText(data.timezoneLabel || "UTC", 10, redactions)
      .toUpperCase()
      .replace(/[^A-Z0-9+-]/g, "") || "UTC";

  const bio = sanitizeAndScrubText(data.bio || "", 200, redactions);

  const sanitizedExhibits: ValidatedDossierResult["exhibits"] = [];

  for (let i = 0; i < data.exhibits.length; i++) {
    const raw = data.exhibits[i];
    const quote = sanitizeAndScrubText(raw.quote, 800, redactions);
    const whatHappened = sanitizeAndScrubText(raw.whatHappened, 320, redactions);
    if (quote.length < 3 || whatHappened.length < 3) {
      warnings.push(`Skipped exhibit #${i + 1} because quote or context became empty after sanitization.`);
      continue;
    }

    const model = sanitizeAndScrubText(raw.model, 55, redactions) || "Unknown Model";
    const provider = sanitizeAndScrubText(raw.provider, 35, redactions) || "Other";
    const source = sanitizeAndScrubText(raw.source, 35, redactions) || "AI Agent";
    const computer = sanitizeAndScrubText(raw.computer, 28, redactions) || "Workstation";
    const projectArea = sanitizeAndScrubText(raw.projectArea, 45, redactions) || "Coding";
    const trigger = normalizeTriggerCategory(raw.trigger, raw.polarity);
    const terms = Array.from(
      new Set(
        raw.terms
          .map((t) => sanitizeAndScrubText(t, 28, redactions).toLowerCase())
          .filter((t) => t.length >= 2)
      )
    ).slice(0, 6);

    const formattedTime = formatDateAndTime(
      raw.timestampUtc || new Date().toISOString(),
      raw.hourLocal,
      tzLabel
    );

    sanitizedExhibits.push({
      number: sanitizedExhibits.length + 1,
      computer,
      source,
      creationSource: raw.creationSource,
      timestampUtc: formattedTime.timestampUtc,
      dateLabel: formattedTime.dateLabel,
      timeWatLabel: formattedTime.timeWatLabel,
      hourWat: formattedTime.hourWat,
      model,
      provider,
      projectArea,
      severity: raw.severity as Severity,
      polarity: raw.polarity,
      trigger,
      terms,
      quote,
      whatHappened,
      inputStyle: raw.inputStyle,
      featured: Boolean(raw.featured || raw.severity === "nuclear"),
    });
  }

  if (sanitizedExhibits.length === 0) {
    throw new Error("No valid exhibits remained after security sanitization.");
  }

  // Derive fallback analytics cleanly from the curated exhibits whenever optional charts aren't provided
  const exhibitCount = sanitizedExhibits.length;
  const rageExhibits = sanitizedExhibits.filter((e) => e.polarity === "rage");
  const nuclearFromEx = rageExhibits.filter((e) => e.severity === "nuclear").length;
  const directFromEx = rageExhibits.filter(
    (e) => e.severity === "direct_insult" || e.severity === "nuclear"
  ).length;

  const totalAngry = Math.max(rageExhibits.length, data.totals?.totalAngryEvents ?? 0);
  const directInsultCount = Math.min(
    totalAngry,
    Math.max(directFromEx, data.totals?.directInsultCount ?? directFromEx)
  );
  const nuclearCount = Math.min(
    totalAngry,
    Math.max(nuclearFromEx, data.totals?.nuclearCount ?? nuclearFromEx)
  );
  const totalHumanMessages = Math.max(
    totalAngry,
    exhibitCount,
    data.totals?.totalHumanMessages ?? Math.max(totalAngry, exhibitCount) * 12
  );
  const totalThreadsAndSessions = Math.max(
    1,
    data.totals?.totalThreadsAndSessions ?? Math.ceil(totalHumanMessages / 8)
  );

  // Hourly array (24)
  const byHourWat = data.byHour
    ? [...data.byHour]
    : (() => {
        const arr = new Array<number>(24).fill(0);
        for (const ex of rageExhibits) {
          arr[ex.hourWat] = (arr[ex.hourWat] || 0) + 1;
        }
        return arr;
      })();

  // Day of week
  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
  const byDayOfWeekWat = data.byDayOfWeek
    ? data.byDayOfWeek.map((d) => ({ day: d.day, count: d.count }))
    : (() => {
        const counts: Record<string, number> = {
          Mon: 0,
          Tue: 0,
          Wed: 0,
          Thu: 0,
          Fri: 0,
          Sat: 0,
          Sun: 0,
        };
        for (const ex of rageExhibits) {
          const dayName = DAY_NAMES[new Date(ex.timestampUtc).getUTCDay()] || "Mon";
          counts[dayName] += 1;
        }
        return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
          day,
          count: counts[day],
        }));
      })();

  // By Month
  const monthMap = new Map<string, { month: string; label: string; count: number }>();
  for (const ex of sanitizedExhibits) {
    const ym = ex.timestampUtc.slice(0, 7);
    const mIdx = Math.max(0, Math.min(11, Number(ym.slice(5, 7)) - 1));
    const entry = monthMap.get(ym) || { month: ym, label: MONTH_SHORT[mIdx] || "JAN", count: 0 };
    entry.count += 1;
    monthMap.set(ym, entry);
  }
  const byMonth = Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month));

  // By Model
  const byModel = data.byModel?.length
    ? data.byModel.map((m) => ({
        model: sanitizeAndScrubText(m.model, 55, redactions) || "Unknown",
        provider: sanitizeAndScrubText(m.provider, 35, redactions) || "Other",
        angryCount: m.angryCount,
        directInsultCount: Math.min(m.angryCount, m.directInsultCount),
        totalMessages: Math.max(m.angryCount, m.totalMessages),
        signatureSin:
          sanitizeAndScrubText(m.signatureSin, 140, redactions) || "Caught slipping during a build",
      }))
    : (() => {
        const map = new Map<
          string,
          { model: string; provider: string; angryCount: number; directInsultCount: number; sin: string }
        >();
        for (const ex of sanitizedExhibits) {
          const cur = map.get(ex.model) || {
            model: ex.model,
            provider: ex.provider,
            angryCount: 0,
            directInsultCount: 0,
            sin: ex.trigger,
          };
          if (ex.polarity === "rage") cur.angryCount += 1;
          if (ex.polarity === "rage" && (ex.severity === "direct_insult" || ex.severity === "nuclear")) {
            cur.directInsultCount += 1;
          }
          map.set(ex.model, cur);
        }
        return Array.from(map.values())
          .sort((a, b) => b.angryCount - a.angryCount)
          .map((m) => ({
            model: m.model,
            provider: m.provider,
            angryCount: m.angryCount,
            directInsultCount: m.directInsultCount,
            totalMessages: m.angryCount * 10,
            signatureSin: m.sin,
          }));
      })();

  // By Computer
  const compMap = new Map<string, { angryCount: number; directInsultCount: number }>();
  for (const ex of sanitizedExhibits) {
    const cur = compMap.get(ex.computer) || { angryCount: 0, directInsultCount: 0 };
    if (ex.polarity === "rage") cur.angryCount += 1;
    if (ex.polarity === "rage" && (ex.severity === "direct_insult" || ex.severity === "nuclear")) cur.directInsultCount += 1;
    compMap.set(ex.computer, cur);
  }
  const byComputer = Array.from(compMap.entries()).map(([computer, c]) => ({
    computer,
    os: "Audited Machine",
    status: "scanned" as const,
    angryCount: c.angryCount,
    directInsultCount: c.directInsultCount,
    totalMessages: c.angryCount * 10,
    threadsOrSessions: Math.max(1, c.angryCount),
    note: "Scanned via agent export",
  }));

  // By Surface
  const surfMap = new Map<string, number>();
  for (const ex of rageExhibits) {
    surfMap.set(ex.source, (surfMap.get(ex.source) || 0) + 1);
  }
  const bySurface = Array.from(surfMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([surface, angryCount]) => ({ surface, angryCount, totalMessages: angryCount * 10 }));

  // By Device Channel
  const chanMap = new Map<string, number>();
  const channelLabels: Record<Exhibit["creationSource"], string> = {
    desktop: "Desktop App",
    web: "Web Browser",
    cli: "Terminal / IDE",
    mobile: "Mobile",
    unknown: "Desktop / Other",
  };
  for (const ex of sanitizedExhibits) {
    const label = channelLabels[ex.creationSource] || "Desktop / Other";
    chanMap.set(label, (chanMap.get(label) || 0) + 1);
  }
  const byDeviceChannel = Array.from(chanMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([channel, count]) => ({
      channel,
      count,
      pct: Math.round((count / exhibitCount) * 100),
    }));

  // Input Style
  const typedCount = sanitizedExhibits.filter((e) => e.inputStyle === "typed").length;
  const voiceCount = sanitizedExhibits.filter((e) => e.inputStyle === "voice").length;
  const inputStyle = data.inputStyle
    ? { typed: data.inputStyle.typed, voice: data.inputStyle.voice }
    : { typed: typedCount, voice: voiceCount };

  // Triggers
  const trigMap = new Map<TriggerCategory, number>();
  for (const ex of sanitizedExhibits) {
    trigMap.set(ex.trigger, (trigMap.get(ex.trigger) || 0) + 1);
  }
  const byTrigger = Array.from(trigMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([category, count]) => ({
      category,
      count,
      description: `Logged in ${count} curated exhibit${count === 1 ? "" : "s"}.`,
    }));

  // Top Terms
  const topTerms = data.topTerms?.length
    ? data.topTerms.map((t) => ({
        term: sanitizeAndScrubText(t.term, 32, redactions).toLowerCase(),
        count: t.count,
        tier: t.tier,
      })).filter((t) => t.term.length > 0)
    : (() => {
        const tMap = new Map<string, number>();
        for (const ex of sanitizedExhibits) {
          for (const term of ex.terms) {
            tMap.set(term, (tMap.get(term) || 0) + 1);
          }
        }
        return Array.from(tMap.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 20)
          .map(([term, count]) => ({ term, count, tier: "roast" as const }));
      })();

  const sortedDates = sanitizedExhibits
    .map((e) => e.timestampUtc.slice(0, 10))
    .sort();

  const dateRange = data.dateRange || {
    first: sortedDates[0] || new Date().toISOString().slice(0, 10),
    last: sortedDates[sortedDates.length - 1] || new Date().toISOString().slice(0, 10),
  };

  const analytics: ArchiveAnalytics = {
    siteDomain: "insult.jstarstudios.com",
    generatedAt: new Date().toISOString(),
    timezoneLabel: tzLabel,
    dateRange,
    totals: {
      totalHumanMessages,
      totalThreadsAndSessions,
      totalAngryEvents: totalAngry,
      directInsultCount,
      nuclearCount,
      computersScanned: data.totals?.computersScanned ?? Math.max(1, byComputer.length),
      computersTotal: data.totals?.computersScanned ?? Math.max(1, byComputer.length),
    },
    byHourWat,
    byDayOfWeekWat,
    byMonth,
    byModel,
    byComputer,
    bySurface,
    byDeviceChannel,
    inputStyle,
    byTrigger,
    topTerms,
  };

  if (redactions.total > 0) {
    warnings.push(
      `Security scrubber automatically redacted ${redactions.total} sensitive item(s) (${redactions.secrets} secrets/tokens, ${redactions.emails} emails, ${redactions.phones} phones, ${redactions.paths} local paths).`
    );
  }

  return {
    bio,
    timezoneLabel: tzLabel,
    analytics,
    exhibits: sanitizedExhibits,
    redactions,
    warnings,
  };
}
