export type Severity = "nuclear" | "direct_insult" | "roast" | "scolding";
export type Polarity = "rage" | "polite";

export const TRIGGER_CATEGORIES = [
  "UI Slop & Dev Jargon",
  "Autonomy & Hand-Holding",
  "Shortcuts & Broken Promises",
  "Ugly/Over-Engineered Visuals",
  "Wrong Branch / Wasted Compute / Overwriting",
  "Slow / Stalled / Confusing",
] as const;

export const POLITE_TRIGGER_CATEGORIES = [
  "Desperate Begging & Pleading",
  "Over-the-Top Love & Gratitude",
  "Excessive Politeness & Apologies",
  "Glazing & Worshipping the Model",
  "Bargaining & Bribes",
  "Emotional Relief & Celebration",
] as const;

export const ALL_TRIGGER_CATEGORIES = [...TRIGGER_CATEGORIES, ...POLITE_TRIGGER_CATEGORIES] as const;

export type TriggerCategory = (typeof ALL_TRIGGER_CATEGORIES)[number];

export interface Exhibit {
  id: string;
  number: number; // 1..N display index within the user's dossier
  username?: string; // e.g. "john"
  authorDisplayName?: string; // e.g. "JStar"
  authorAvatarUrl?: string | null;
  authorAccentHex?: string;
  computer: string;
  source: string; // e.g. "T3 Code", "Cursor", "Claude Code", "Codex", "ChatGPT"
  creationSource: "web" | "desktop" | "mobile" | "cli" | "unknown";
  timestampUtc: string;
  dateLabel: string; // e.g. "11 DEC 2026"
  timeWatLabel: string; // e.g. "15:36 WAT" or local time label
  hourWat: number; // 0..23
  model: string;
  provider: string;
  projectArea: string;
  severity: Severity;
  polarity?: Polarity;
  archived?: boolean;
  trigger: TriggerCategory;
  terms: string[];
  quote: string;
  whatHappened: string;
  inputStyle: "typed" | "voice";
  featured?: boolean;
}

export interface ModelStat {
  model: string;
  provider: string;
  angryCount: number;
  directInsultCount: number;
  totalMessages: number;
  signatureSin: string;
}

export interface ComputerStat {
  computer: string;
  os: string;
  status: "scanned" | "partial" | "unreachable";
  angryCount: number;
  directInsultCount: number;
  totalMessages: number;
  threadsOrSessions: number;
  note: string;
}

export interface SurfaceStat {
  surface: string;
  angryCount: number;
  totalMessages: number;
}

export interface TriggerStat {
  category: TriggerCategory;
  count: number;
  description: string;
}

export interface TermStat {
  term: string;
  count: number;
  tier: "personal" | "roast" | "exclamation";
}

export interface ArchiveAnalytics {
  siteDomain: string;
  generatedAt: string;
  timezoneLabel?: string;
  dateRange: { first: string; last: string };
  totals: {
    totalHumanMessages: number;
    totalThreadsAndSessions: number;
    totalAngryEvents: number;
    directInsultCount: number;
    nuclearCount: number;
    computersScanned: number;
    computersTotal: number;
  };
  byHourWat: number[]; // length 24 (0..23)
  byDayOfWeekWat: Array<{ day: string; count: number }>;
  byMonth: Array<{ month: string; label: string; count: number }>;
  byModel: ModelStat[];
  byComputer: ComputerStat[];
  bySurface: SurfaceStat[];
  byDeviceChannel: Array<{ channel: string; count: number; pct: number }>;
  inputStyle: { typed: number; voice: number };
  byTrigger: TriggerStat[];
  topTerms: TermStat[];
}

export interface PublicUser {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  accentHex: string;
  createdAt: string;
  hasDossier: boolean;
  exhibitCount: number;
  politeCount?: number;
  totalAngryEvents: number;
  directInsultCount: number;
  nuclearCount: number;
  topModel: string | null;
}

export interface AuthSessionUser {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  accentHex: string;
}
