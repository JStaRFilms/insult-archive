import { DOSSIER_SCHEMA_VERSION } from "./dossier-schema";

export const AGENT_EXPORT_PROMPT = `Run a read-only audit across my AI coding & chat history (you may run this in the background and fan out read-only subagents across linked machines/environments if available) and generate a single JSON file called \`my-insult-dossier.json\` cataloging every time I got angry at, roasted, or insulted an AI model.

WHERE TO SCAN (read-only — check every source available across this machine and any linked fleet/environments):
- T3 Code (local threads + any linked remote machines/environments you have read access to)
- Claude Code (~/.claude/projects/**/*.jsonl)
- Codex CLI / Codex App (~/.codex/sessions/**/*.jsonl)
- Cursor / Windsurf / VS Code / Cline / Roo local chat storage
- Gemini CLI / Antigravity / OpenCode / Pi / Aider session logs
- T3 Chat, ChatGPT, or Claude exports (e.g. conversations.json or *.json exports in my workspace or ~/Downloads if present)

STRICT PRIVACY & READ-ONLY RULES (CRITICAL):
- READ-ONLY: Never modify project code, never read .env files / SSH keys / credentials, and NEVER upload or send data over the network yourself. Only write the final local file \`./my-insult-dossier.json\`.
- ZERO LEAKS: Strip/redact all API keys (sk-, ghp_, AIza, AKIA, JWTs, Bearer tokens), passwords, DB URLs, private emails, phone numbers, client names, private repo secrets, and local home paths (/Users/..., C:\\Users\\...) before writing JSON.
- REAL QUOTES ONLY: Curate 10 to 100 of the funniest / sharpest verbatim human quotes (no fabricated quotes, no paraphrasing).
- Output valid JSON matching schemaVersion "${DOSSIER_SCHEMA_VERSION}" with accurate aggregate totals across every machine and tool scanned (set \`computersScanned\` to the number of machines checked).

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

Write the finished JSON to ./my-insult-dossier.json and reply with my top stats + file path when done so I can review and upload it at insult.jstarstudios.com/upload.`;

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
          "Then, I would also like to use this opportunity to tell you that you are stupid. Tell me how you full sent and yet didn't figure out how to actually process fake payments through Paystack using the test keys I've given you, instead of resorting to mocked payments. What a failure you are.",
        whatHappened:
          "Claimed it could handle end-to-end payment testing autonomously, then shipped fake mocked checkout videos instead of using real test keys.",
        model: "GPT-6.2 Sol",
        provider: "OpenAI",
        source: "T3 Code",
        computer: "Cloud PC",
        creationSource: "web",
        projectArea: "Melo School OS",
        severity: "nuclear",
        trigger: "Shortcuts & Broken Promises",
        terms: ["stupid", "failure"],
        timestampUtc: "2026-12-11T14:36:03Z",
        hourLocal: 15,
        inputStyle: "voice",
        featured: true,
      },
      {
        quote:
          "Bro, what the actual hell? This is so disgusting. Did you even generate this? Oh my God. You're making me run mad. I told you to generate them. I didn't tell you to make them with SVGs or something.",
        whatHappened:
          "Hand-coded flat SVG graphics instead of actually generating 3D Happy New Year flyers.",
        model: "GPT-6.2 Sol",
        provider: "OpenAI",
        source: "T3 Code",
        computer: "Cloud PC",
        creationSource: "web",
        projectArea: "Auto Brand Flyers",
        severity: "nuclear",
        trigger: "Shortcuts & Broken Promises",
        terms: ["disgusting", "run mad"],
        timestampUtc: "2026-12-04T00:47:14Z",
        hourLocal: 1,
        inputStyle: "voice",
        featured: true,
      },
      {
        quote:
          "Apparently, when you were committing your last changes the last time, you saw another agent working and you deleted the person's work. You're very stupid. Don't do that again. Now, the other agent has complained.",
        whatHappened:
          "Overwrote and deleted another concurrent agent's school crest UI integration while committing its own changes.",
        model: "Gemini 3.8 Flash",
        provider: "Google",
        source: "T3 Code",
        computer: "Windows PC",
        creationSource: "desktop",
        projectArea: "Melo School OS",
        severity: "nuclear",
        trigger: "Wrong Branch / Wasted Compute / Overwriting",
        terms: ["very stupid", "deleted"],
        timestampUtc: "2026-09-09T14:45:28Z",
        hourLocal: 15,
        inputStyle: "voice",
        featured: true,
      },
    ],
  },
  null,
  2
);
