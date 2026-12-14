import { DOSSIER_SCHEMA_VERSION } from "./dossier-schema";

export const AGENT_EXPORT_PROMPT = `Audit my local AI coding & chat history (read-only — do not modify any files outside the export) and generate a JSON file called \`my-insult-dossier.json\` that catalogs every time I got angry at, roasted, or insulted an AI model.

WHERE TO LOOK (check whatever exists on this machine):
- Claude Code (~/.claude/projects/**/*.jsonl)
- Codex CLI (~/.codex/sessions/**/*.jsonl)
- Cursor / Windsurf / VS Code chat storage
- Gemini CLI / Antigravity / OpenCode / T3 Code / Pi local session logs
- Any exported ChatGPT/Claude conversations.json in my workspace if present

STRICT PRIVACY & SAFETY RULES (CRITICAL):
- NEVER include API keys, tokens, passwords, connection strings, private emails, phone numbers, client names, or local file paths (/Users/..., C:\\Users\\...). Redact any sensitive fragments before writing JSON.
- Output ONLY valid JSON (no markdown fences, no commentary) matching schemaVersion "${DOSSIER_SCHEMA_VERSION}".
- Keep curated exhibits between 10 and 100 of the funniest / sharpest real verbatim human quotes (no fabricated quotes!).

REQUIRED JSON FORMAT:
{
  "schemaVersion": "${DOSSIER_SCHEMA_VERSION}",
  "bio": "1-sentence summary of your AI rage habits (max 200 chars)",
  "timezoneLabel": "UTC",
  "dateRange": { "first": "YYYY-MM-DD", "last": "YYYY-MM-DD" },
  "totals": {
    "totalHumanMessages": 0,
    "totalThreadsAndSessions": 0,
    "totalAngryEvents": 0,
    "directInsultCount": 0,
    "nuclearCount": 0,
    "computersScanned": 1
  },
  "byHour": [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  "byDayOfWeek": [
    { "day": "Mon", "count": 0 },
    { "day": "Tue", "count": 0 },
    { "day": "Wed", "count": 0 },
    { "day": "Thu", "count": 0 },
    { "day": "Fri", "count": 0 },
    { "day": "Sat", "count": 0 },
    { "day": "Sun", "count": 0 }
  ],
  "inputStyle": { "typed": 0, "voice": 0 },
  "byModel": [
    {
      "model": "Model Name",
      "provider": "OpenAI | Anthropic | Google | Other",
      "angryCount": 12,
      "directInsultCount": 6,
      "totalMessages": 240,
      "signatureSin": "Short summary of what this model kept messing up"
    }
  ],
  "topTerms": [
    { "term": "bro", "count": 14, "tier": "exclamation" },
    { "term": "slop", "count": 9, "tier": "roast" }
  ],
  "exhibits": [
    {
      "quote": "Exact verbatim human message (3-800 chars, secrets redacted)",
      "whatHappened": "1-2 plain-English sentences explaining why you snapped",
      "model": "GPT-6.3 Astra / Gemini 4 Neon / Opus 5.5",
      "provider": "Anthropic",
      "source": "Claude Code",
      "computer": "MacBook Pro",
      "creationSource": "cli",
      "projectArea": "Landing Page",
      "severity": "nuclear | direct_insult | roast | scolding",
      "trigger": "UI Slop & Dev Jargon | Autonomy & Hand-Holding | Shortcuts & Broken Promises | Ugly/Over-Engineered Visuals | Wrong Branch / Wasted Compute / Overwriting | Slow / Stalled / Confusing",
      "terms": ["slop", "broken"],
      "timestampUtc": "2026-10-12T19:42:00Z",
      "hourLocal": 19,
      "inputStyle": "typed",
      "featured": true
    }
  ]
}

Write the finished JSON to ./my-insult-dossier.json and tell me when it's ready so I can upload it to insult.jstarstudios.com/upload.`;

export const SAMPLE_DOSSIER_JSON = JSON.stringify(
  {
    schemaVersion: DOSSIER_SCHEMA_VERSION,
    bio: "Sample dossier — 42 outbursts across Claude Code and Cursor while shipping side projects at 2 AM.",
    timezoneLabel: "EST",
    dateRange: { first: "2026-06-01", last: "2026-12-10" },
    totals: {
      totalHumanMessages: 1840,
      totalThreadsAndSessions: 215,
      totalAngryEvents: 42,
      directInsultCount: 19,
      nuclearCount: 3,
      computersScanned: 1,
    },
    inputStyle: { typed: 34, voice: 8 },
    byModel: [
      {
        model: "GPT-6.3 Astra",
        provider: "OpenAI",
        angryCount: 24,
        directInsultCount: 11,
        totalMessages: 980,
        signatureSin: "Apologized profusely while breaking the exact same import three times",
      },
      {
        model: "Gemini 4 Neon",
        provider: "Google",
        angryCount: 18,
        directInsultCount: 8,
        totalMessages: 860,
        signatureSin: "Rewrote working CSS into a 400-line purple gradient nightmare",
      },
    ],
    topTerms: [
      { term: "slop", count: 11, tier: "roast" },
      { term: "bro", count: 16, tier: "exclamation" },
      { term: "delusional", count: 6, tier: "personal" },
    ],
    exhibits: [
      {
        quote:
          "Bro I asked you to align ONE button and you refactored my entire auth middleware into a hallucinated library that does not exist.",
        whatHappened:
          "Asked for a 1-line Tailwind padding fix; the agent edited 9 files and invented an npm package.",
        model: "GPT-6.3 Astra",
        provider: "OpenAI",
        source: "Claude Code",
        computer: "MacBook Pro",
        creationSource: "cli",
        projectArea: "Checkout Flow",
        severity: "nuclear",
        trigger: "Wrong Branch / Wasted Compute / Overwriting",
        terms: ["bro", "hallucinated"],
        timestampUtc: "2026-11-18T02:14:00Z",
        hourLocal: 21,
        inputStyle: "typed",
        featured: true,
      },
      {
        quote:
          "Stop saying 'You are absolutely right!' and actually fix the TypeScript error I literally pasted in front of your face.",
        whatHappened:
          "Model agreed enthusiastically four turns in a row while returning identical broken code.",
        model: "Gemini 4 Neon",
        provider: "Google",
        source: "Cursor",
        computer: "MacBook Pro",
        creationSource: "desktop",
        projectArea: "API Routes",
        severity: "direct_insult",
        trigger: "Shortcuts & Broken Promises",
        terms: ["delusional", "broken"],
        timestampUtc: "2026-12-03T18:45:00Z",
        hourLocal: 13,
        inputStyle: "voice",
        featured: true,
      },
      {
        quote:
          "Why does this pricing card look like a 2019 crypto scam? Delete the glowing neon gradient immediately.",
        whatHappened:
          "Requested a minimal editorial table; model generated animated purple glassmorphism cards.",
        model: "Gemini 4 Neon",
        provider: "Google",
        source: "Cursor",
        computer: "MacBook Pro",
        creationSource: "desktop",
        projectArea: "Pricing UI",
        severity: "roast",
        trigger: "Ugly/Over-Engineered Visuals",
        terms: ["slop", "neon"],
        timestampUtc: "2026-12-09T23:10:00Z",
        hourLocal: 18,
        inputStyle: "typed",
        featured: false,
      },
    ],
  },
  null,
  2
);
