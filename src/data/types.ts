export type Severity = "nuclear" | "direct_insult" | "roast" | "scolding";

export type TriggerCategory =
  | "UI Slop & Dev Jargon"
  | "Autonomy & Hand-Holding"
  | "Shortcuts & Broken Promises"
  | "Ugly/Over-Engineered Visuals"
  | "Wrong Branch / Wasted Compute / Overwriting"
  | "Slow / Stalled / Confusing";

export interface Exhibit {
  id: string;
  number: number; // 1..N display index
  computer: "JOHNSAX" | "vmi3718003" | "MSI";
  source: string; // e.g. "T3 Code", "Pi CLI", "Codex", "Antigravity", "Gemini CLI", "OpenCode"
  creationSource: "web" | "desktop" | "mobile" | "cli" | "unknown";
  timestampUtc: string;
  dateLabel: string; // e.g. "11 DEC 2026"
  timeWatLabel: string; // e.g. "15:36 WAT"
  hourWat: number; // 0..23
  model: string;
  provider: string;
  projectArea: string;
  severity: Severity;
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
  computer: "JOHNSAX" | "vmi3718003" | "MSI" | "MacBook Air (2)";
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
