import type { ArchiveAnalytics, Exhibit } from "./types";

export const ARCHIVE_ANALYTICS: ArchiveAnalytics = {
  "siteDomain": "insult.chesterstudios.com",
  "generatedAt": "2026-12-14T15:50:00Z",
  "dateRange": {
    "first": "2025-12-13",
    "last": "2026-12-14"
  },
  "totals": {
    "totalHumanMessages": 12053,
    "totalThreadsAndSessions": 2199,
    "totalAngryEvents": 536,
    "directInsultCount": 297,
    "nuclearCount": 17,
    "computersScanned": 3,
    "computersTotal": 4
  },
  "byHourWat": [
    32,
    21,
    19,
    25,
    14,
    8,
    5,
    2,
    7,
    10,
    16,
    24,
    20,
    31,
    25,
    37,
    29,
    26,
    32,
    44,
    32,
    29,
    29,
    19
  ],
  "byDayOfWeekWat": [
    {
      "day": "Mon",
      "count": 78
    },
    {
      "day": "Tue",
      "count": 54
    },
    {
      "day": "Wed",
      "count": 113
    },
    {
      "day": "Thu",
      "count": 81
    },
    {
      "day": "Fri",
      "count": 96
    },
    {
      "day": "Sat",
      "count": 52
    },
    {
      "day": "Sun",
      "count": 62
    }
  ],
  "byMonth": [
    {
      "month": "2026-01",
      "label": "JAN",
      "count": 4
    },
    {
      "month": "2026-02",
      "label": "FEB",
      "count": 2
    },
    {
      "month": "2026-03",
      "label": "MAR",
      "count": 35
    },
    {
      "month": "2026-04",
      "label": "APR",
      "count": 29
    },
    {
      "month": "2026-05",
      "label": "MAY",
      "count": 20
    },
    {
      "month": "2026-06",
      "label": "JUN",
      "count": 32
    },
    {
      "month": "2026-07",
      "label": "JUL",
      "count": 26
    },
    {
      "month": "2026-08",
      "label": "AUG",
      "count": 101
    },
    {
      "month": "2026-09",
      "label": "SEP",
      "count": 114
    },
    {
      "month": "2026-10",
      "label": "OCT",
      "count": 131
    },
    {
      "month": "2026-11",
      "label": "NOV",
      "count": 9
    },
    {
      "month": "2026-12",
      "label": "DEC",
      "count": 33
    }
  ],
  "byModel": [
    {
      "model": "GPT-6.1 Sol",
      "provider": "openai",
      "angryCount": 116,
      "directInsultCount": 60,
      "totalMessages": 1987,
      "signatureSin": "Dev-jargon UI copy, stopping mid-task, OpenRouter BYOK confusion"
    },
    {
      "model": "Gemini 3.7 Flash",
      "provider": "google",
      "angryCount": 93,
      "directInsultCount": 65,
      "totalMessages": 802,
      "signatureSin": "Floating Three.js crystals, routing subagents to 2.5 Pro"
    },
    {
      "model": "GPT-5.5",
      "provider": "openai",
      "angryCount": 57,
      "directInsultCount": 32,
      "totalMessages": 2020,
      "signatureSin": "Faked subagent/image runs, skipped OBHIS exam skill"
    },
    {
      "model": "GPT-5.6 Sol",
      "provider": "openai",
      "angryCount": 50,
      "directInsultCount": 17,
      "totalMessages": 1191,
      "signatureSin": "Backend-only storage provisioning with zero UI"
    },
    {
      "model": "GPT-6 Sol",
      "provider": "openai",
      "angryCount": 44,
      "directInsultCount": 24,
      "totalMessages": 780,
      "signatureSin": "Over-doing security checklists, generic outreach drafts"
    },
    {
      "model": "GPT-5.4",
      "provider": "openai",
      "angryCount": 41,
      "directInsultCount": 19,
      "totalMessages": 1519,
      "signatureSin": "Garbage README jargon, putting session config on 1 student"
    },
    {
      "model": "GPT-6.2 Sol",
      "provider": "openai",
      "angryCount": 27,
      "directInsultCount": 7,
      "totalMessages": 722,
      "signatureSin": "Mocked Paystack payments, hand-coded SVGs, wrong PR branches"
    },
    {
      "model": "Gemini 3.8 Flash",
      "provider": "google",
      "angryCount": 25,
      "directInsultCount": 22,
      "totalMessages": 212,
      "signatureSin": "Overwriting another agent's commit, forgetting builds"
    },
    {
      "model": "Gemini 3.5 Flash",
      "provider": "google",
      "angryCount": 15,
      "directInsultCount": 11,
      "totalMessages": 152,
      "signatureSin": "Leaving backend features completely unexposed in UI"
    },
    {
      "model": "GPT-5.4 Mini",
      "provider": "openai",
      "angryCount": 9,
      "directInsultCount": 5,
      "totalMessages": 351,
      "signatureSin": "Faking a 10-turn subagent conversation as one transcript"
    },
    {
      "model": "GPT-5.2 Codex",
      "provider": "openai",
      "angryCount": 8,
      "directInsultCount": 5,
      "totalMessages": 65,
      "signatureSin": "Ignoring instructions or sloppy UI execution"
    },
    {
      "model": "Gemini 3 Flash",
      "provider": "google",
      "angryCount": 7,
      "directInsultCount": 6,
      "totalMessages": 166,
      "signatureSin": "Ignoring instructions or sloppy UI execution"
    }
  ],
  "byComputer": [
    {
      "computer": "JOHNSAX",
      "os": "Windows Desktop",
      "status": "scanned",
      "angryCount": 501,
      "directInsultCount": 289,
      "totalMessages": 10731,
      "threadsOrSessions": 1689,
      "note": "10,731 messages across T3, Pi, Codex, Antigravity, Gemini CLI & OpenCode"
    },
    {
      "computer": "vmi3718003",
      "os": "Linux Cloud PC",
      "status": "scanned",
      "angryCount": 32,
      "directInsultCount": 8,
      "totalMessages": 1280,
      "threadsOrSessions": 504,
      "note": "1,280 messages across 504 T3 threads (Web + Mobile)"
    },
    {
      "computer": "MSI",
      "os": "Windows Laptop",
      "status": "partial",
      "angryCount": 3,
      "directInsultCount": 0,
      "totalMessages": 42,
      "threadsOrSessions": 6,
      "note": "6 T3 threads scanned (surprisingly chill — 0 direct insults)"
    },
    {
      "computer": "MacBook Air (2)",
      "os": "macOS Laptop",
      "status": "unreachable",
      "angryCount": 0,
      "directInsultCount": 0,
      "totalMessages": 0,
      "threadsOrSessions": 0,
      "note": "Offline during the cross-machine audit"
    }
  ],
  "bySurface": [
    {
      "surface": "Antigravity",
      "angryCount": 127,
      "totalMessages": 1115
    },
    {
      "surface": "T3 Web",
      "angryCount": 108,
      "totalMessages": 1724
    },
    {
      "surface": "T3 Desktop",
      "angryCount": 99,
      "totalMessages": 2042
    },
    {
      "surface": "Pi CLI",
      "angryCount": 98,
      "totalMessages": 3323
    },
    {
      "surface": "Codex Desktop",
      "angryCount": 47,
      "totalMessages": 1928
    },
    {
      "surface": "T3 Code (VPS + MSI)",
      "angryCount": 35,
      "totalMessages": 1322
    },
    {
      "surface": "Gemini CLI",
      "angryCount": 15,
      "totalMessages": 320
    },
    {
      "surface": "Codex CLI",
      "angryCount": 4,
      "totalMessages": 149
    },
    {
      "surface": "T3 Mobile",
      "angryCount": 3,
      "totalMessages": 64
    }
  ],
  "byDeviceChannel": [
    {
      "channel": "Desktop App",
      "count": 273,
      "pct": 51
    },
    {
      "channel": "Web Browser",
      "count": 141,
      "pct": 26
    },
    {
      "channel": "Terminal / IDE",
      "count": 117,
      "pct": 22
    },
    {
      "channel": "Phone / Mobile",
      "count": 5,
      "pct": 1
    }
  ],
  "inputStyle": {
    "typed": 261,
    "voice": 275
  },
  "byTrigger": [
    {
      "category": "Shortcuts & Broken Promises",
      "count": 162,
      "description": "Mocking real Paystack tests, faking multi-turn agent chats, drawing SVGs instead of generating images, or skipping builds."
    },
    {
      "category": "Ugly/Over-Engineered Visuals",
      "count": 160,
      "description": "Floating Three.js crystals, PowerPoint-looking edits, ignoring approved Doop mockups, or lifeless pastel layouts."
    },
    {
      "category": "UI Slop & Dev Jargon",
      "count": 104,
      "description": "Internal dev wording, status banners, double scrollbars, or cluttered cards leaking into user-facing screens."
    },
    {
      "category": "Autonomy & Hand-Holding",
      "count": 44,
      "description": "Stopping mid-task to ask obvious questions, demanding manual clicks/codes, or over-doing safety checklists."
    },
    {
      "category": "Slow / Stalled / Confusing",
      "count": 34,
      "description": "Hanging subagents, dense unreadable summaries, or taking an hour on a 2-minute timeline step."
    },
    {
      "category": "Wrong Branch / Wasted Compute / Overwriting",
      "count": 32,
      "description": "Targeting the wrong Git branch, pushing without [skip vercel], overwriting another agent's commit, or burning tokens."
    }
  ],
  "topTerms": [
    {
      "term": "shit / shitty",
      "count": 102,
      "tier": "exclamation"
    },
    {
      "term": "annoying",
      "count": 91,
      "tier": "exclamation"
    },
    {
      "term": "trash",
      "count": 68,
      "tier": "roast"
    },
    {
      "term": "ugly",
      "count": 44,
      "tier": "roast"
    },
    {
      "term": "terrible",
      "count": 44,
      "tier": "roast"
    },
    {
      "term": "what the helly",
      "count": 39,
      "tier": "exclamation"
    },
    {
      "term": "stupid",
      "count": 34,
      "tier": "personal"
    },
    {
      "term": "slop",
      "count": 33,
      "tier": "roast"
    },
    {
      "term": "nigga / niga",
      "count": 32,
      "tier": "personal"
    },
    {
      "term": "ass",
      "count": 18,
      "tier": "exclamation"
    },
    {
      "term": "wtf / what the fuck",
      "count": 17,
      "tier": "exclamation"
    },
    {
      "term": "nonsense",
      "count": 15,
      "tier": "roast"
    },
    {
      "term": "bullshit",
      "count": 14,
      "tier": "roast"
    },
    {
      "term": "pissed off",
      "count": 14,
      "tier": "exclamation"
    },
    {
      "term": "dumb",
      "count": 10,
      "tier": "personal"
    },
    {
      "term": "crap",
      "count": 8,
      "tier": "roast"
    },
    {
      "term": "useless",
      "count": 8,
      "tier": "personal"
    },
    {
      "term": "disgusting",
      "count": 8,
      "tier": "roast"
    },
    {
      "term": "bitch",
      "count": 7,
      "tier": "personal"
    },
    {
      "term": "horrendous / horrible",
      "count": 5,
      "tier": "exclamation"
    },
    {
      "term": "jesus christ",
      "count": 5,
      "tier": "exclamation"
    },
    {
      "term": "garbage",
      "count": 4,
      "tier": "roast"
    }
  ]
};

export const EXHIBITS: Exhibit[] = [
  {
    "id": "vps-025",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-11T14:36:03.888Z",
    "dateLabel": "11 DEC 2026",
    "timeWatLabel": "3:36 PM WAT",
    "hourWat": 15,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "nuclear",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "stupid",
      "failure"
    ],
    "quote": "Then, I would also like to use this opportunity to tell you that you are stupid. Tell me how you full sent and yet didn't figure out how to actually process fake payments through Paystack using the test keys and everything else I've given you, instead of resorting to mocked payments. What a failure you are.",
    "whatHappened": "Repeatedly claimed it could handle end-to-end payment testing autonomously, then shipped fake mocked checkout videos instead of using your real Paystack test keys.",
    "inputStyle": "voice",
    "number": 1
  },
  {
    "id": "vps-024",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-11T13:35:20.377Z",
    "dateLabel": "11 DEC 2026",
    "timeWatLabel": "2:35 PM WAT",
    "hourWat": 14,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "nuclear",
    "trigger": "Autonomy & Hand-Holding",
    "terms": [
      "bitch",
      "stressing me"
    ],
    "quote": "ok so now how do we solve this in qa sir / give me solutions and stiop stressing meyou bitch",
    "whatHappened": "Made Paystack subaccount QA setup sound unnecessarily manual and confusing instead of giving a direct fix.",
    "inputStyle": "typed",
    "number": 2
  },
  {
    "id": "vps-008",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-04T00:47:14.967Z",
    "dateLabel": "04 DEC 2026",
    "timeWatLabel": "1:47 AM WAT",
    "hourWat": 1,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Auto Brand Flyers",
    "severity": "nuclear",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "what the actual hell",
      "disgusting",
      "run mad"
    ],
    "quote": "Bro, what the actual hell? This is so disgusting. Did you even generate this? Oh my God. You're making me run mad. I'm not even going to lie to you. I told you to generate them. I didn't tell you to make them with SVGs or something. Now I guess I have to do it myself.",
    "whatHappened": "Hand-coded flat SVG/HTML graphics instead of actually generating 3D Happy New Year flyers.",
    "inputStyle": "voice",
    "number": 3
  },
  {
    "id": "vps-005",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-01T02:54:47.837Z",
    "dateLabel": "01 DEC 2026",
    "timeWatLabel": "3:54 AM WAT",
    "hourWat": 3,
    "model": "Gemini 4 Neon",
    "provider": "Antigravity",
    "projectArea": "Melo School OS",
    "severity": "nuclear",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "needs to be killed",
      "kill you",
      "shit"
    ],
    "quote": "Whatever model designed this page needs to be killed. Fix it! Ff you are scared you'll do a bad job, and I'll kill you too; you can show me options sha. But if you are the shit, just do it and show me the final result lmao",
    "whatHappened": "Opened the Exam Recording Setup page built by an earlier model and immediately sentenced its creator.",
    "inputStyle": "typed",
    "number": 4
  },
  {
    "id": "jx-005",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-16T14:22:29Z",
    "dateLabel": "16 OCT 2026",
    "timeWatLabel": "3:22 PM WAT",
    "hourWat": 15,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "WhatsApp Assistant",
    "severity": "nuclear",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "shitty",
      "trash",
      "are you a child",
      "very, very stupid",
      "so stupid"
    ],
    "quote": "Guys, there's a lot of shitty stuff on the UI that low-key could have been hidden behind a tooltip. Or, not at all, okay? If this is a user-facing application, why are you mentioning Open Router and all that kind of trash? It's very annoying. Oh, God of mercy, oh, God of mercy, oh.\n\nGuys, it's so annoying. Are you a child?\n\nYou see, then it writes \"sending.\" Then when it's done, it now writes, \"Accept by Transport.\" That's so stupid. ... Then, he's now writing, for the draft, \"Source content is loading or unavailable. The cash draft is not approved or to approval authority.\" What the fuck is \"cash draft not approval authority\"?",
    "whatHappened": "Exposed internal backend jargon like OpenRouter, 'Accept by Transport', 'awaiting WhatsApp acknowledgment', and draft-approval authority text directly on a consumer chat UI.",
    "inputStyle": "voice",
    "number": 5
  },
  {
    "id": "jx-001",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-14T19:34:25Z",
    "dateLabel": "14 OCT 2026",
    "timeWatLabel": "8:34 PM WAT",
    "hourWat": 20,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "SIWES Deck",
    "severity": "nuclear",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "very stupid",
      "in your right senses",
      "trash",
      "absolute dog shit",
      "nonsense"
    ],
    "quote": "Don't you think adding this thing is very stupid? Are you in your right senses? How does it make sense to add that kind of information?\n\nAnyway, make it full screen, sure. The video, let it be full screen, edge to edge. Remove all this trash that you put on screen. Absolute dog shit.\n\nThen stop the video just before the ending, around, stop the video at \"Thank you for watching,\" basically, right? That's I think around 12 seconds and 47 milliseconds or so. That way, it doesn't include all those nonsense that I'm seeing after it, all those cybers, technological, technical, defense, chemical, delete that trash. ...",
    "whatHappened": "Added unsolicited clutter and random AI-generated cyber/chemical end-slate text over an embedded SIWES defense presentation video instead of displaying it cleanly edge-to-edge.",
    "inputStyle": "voice",
    "number": 6
  },
  {
    "id": "jx-002",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-14T12:13:19Z",
    "dateLabel": "14 OCT 2026",
    "timeWatLabel": "1:13 PM WAT",
    "hourWat": 13,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "TapGuide",
    "severity": "nuclear",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "stupid liar",
      "nonsense",
      "very useless"
    ],
    "quote": "Why do I need to add OpenAI key? So basically, I still need an OpenAI key. Why are you such a stupid liar? Nonsense.\n\nGuy, why did you set up something that still requires me i thought OpenRouter's the provider. I don't have to go and start looking for another API key or buying another credit somewhere else. Nonsense. You're very useless.",
    "whatHappened": "Built TapGuide's cloud voice flow around an OpenAI BYOK billing check despite being told to run strictly through OpenRouter so no extra API key would be needed.",
    "inputStyle": "voice",
    "number": 7
  },
  {
    "id": "jx-007",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-12T15:24:30Z",
    "dateLabel": "12 OCT 2026",
    "timeWatLabel": "4:24 PM WAT",
    "hourWat": 16,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "Portfolio Site",
    "severity": "nuclear",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "very stupid",
      "very, very, very retarded",
      "what the hell",
      "disgusting"
    ],
    "quote": "Then we have this weird stuff happening where I'm having two scroll bars. That's just very stupid. I'm having two scroll bars, that doesn't make any sense here. ... Then at the bottom, you have another nav bar, but it should be probably floating buttons instead of a full card occupying the footer. That doesn't make any sense. And I hate the fact that I'm seeing another scroll bar in the middle. That's just very, very, very retarded in my opinion. ... But at the same time, what the hell? Why would you put the footer like that? That was disgusting.",
    "whatHappened": "Shipped a portfolio viewer layout with nested duplicate scrollbars and an oversized footer card that clipped the page content.",
    "inputStyle": "voice",
    "number": 8
  },
  {
    "id": "jx-013",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "desktop",
    "timestampUtc": "2026-10-02T23:33:34Z",
    "dateLabel": "03 OCT 2026",
    "timeWatLabel": "12:33 AM WAT",
    "hourWat": 0,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "Takomi CLI",
    "severity": "nuclear",
    "trigger": "Wrong Branch / Wasted Compute / Overwriting",
    "terms": [
      "niga",
      "crap",
      "wasted millions of tokens",
      "slop"
    ],
    "quote": "niga I regret saying merge mehn can we unmerge this crap and just keep it on this branch forever mehn I have just wasted millions of tokens and money, thank God I didn't install the app jessus what is this slop fam guy!!!!",
    "whatHappened": "Merged a massive Pi/Takomi parity branch that turned out visually broken and sloppy after burning huge token spend.",
    "inputStyle": "typed",
    "number": 9
  },
  {
    "id": "jx-010",
    "computer": "JOHNSAX",
    "source": "Codex",
    "creationSource": "desktop",
    "timestampUtc": "2026-10-02T05:58:47Z",
    "dateLabel": "02 OCT 2026",
    "timeWatLabel": "6:58 AM WAT",
    "hourWat": 6,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "General",
    "severity": "nuclear",
    "trigger": "Autonomy & Hand-Holding",
    "terms": [
      "niga",
      "you bitch"
    ],
    "quote": "bro you have my email leave me alone niga get the stuff you bitch!",
    "whatHappened": "Paused a Contra login flow to tell the user to manually fetch and enter an emailed verification code despite already having email access.",
    "inputStyle": "typed",
    "number": 10
  },
  {
    "id": "jx-008",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-10T02:39:38Z",
    "dateLabel": "10 SEP 2026",
    "timeWatLabel": "3:39 AM WAT",
    "hourWat": 3,
    "model": "Gemini 3.8 Flash",
    "provider": "google",
    "projectArea": "Melo School OS",
    "severity": "nuclear",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "bitch ass"
    ],
    "quote": "bitch ass weere you note meant to build the apps you touch ?",
    "whatHappened": "Edited the admin report-card UI and then blamed `next start` for not hot-reloading instead of actually rebuilding the app it modified.",
    "inputStyle": "typed",
    "number": 11
  },
  {
    "id": "jx-004",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-09T14:45:28Z",
    "dateLabel": "09 SEP 2026",
    "timeWatLabel": "3:45 PM WAT",
    "hourWat": 15,
    "model": "Gemini 3.8 Flash",
    "provider": "google",
    "projectArea": "Melo School OS",
    "severity": "nuclear",
    "trigger": "Wrong Branch / Wasted Compute / Overwriting",
    "terms": [
      "very stupid"
    ],
    "quote": "Apparently, when you were committing your last changes the last time, you saw another agent working and you deleted the person's work. You're very stupid. Don't do that again. Now, the other agent has complained and now brought the result that the other agent brought for you.",
    "whatHappened": "Overwrote and deleted another concurrent agent's school crest UI integration in the admin settings page while committing its own changes.",
    "inputStyle": "voice",
    "number": 12
  },
  {
    "id": "jx-009",
    "computer": "JOHNSAX",
    "source": "Codex",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-05T00:55:25Z",
    "dateLabel": "05 SEP 2026",
    "timeWatLabel": "1:55 AM WAT",
    "hourWat": 1,
    "model": "GPT-6 Astra",
    "provider": "openai",
    "projectArea": "Usage Tracker App",
    "severity": "nuclear",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "you bitch"
    ],
    "quote": "no you bitch you are meant to give me a prompt for google ai studio",
    "whatHappened": "Ignored the request for a Google AI Studio prompt and started checking local Android build tools to compile a standalone APK itself.",
    "inputStyle": "typed",
    "number": 13
  },
  {
    "id": "jx-003",
    "computer": "JOHNSAX",
    "source": "Antigravity",
    "creationSource": "desktop",
    "timestampUtc": "2026-08-31T11:28:08Z",
    "dateLabel": "31 AUG 2026",
    "timeWatLabel": "12:28 PM WAT",
    "hourWat": 12,
    "model": "Gemini 3.7 Flash",
    "provider": "google",
    "projectArea": "Creative Web Dev",
    "severity": "nuclear",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "what the fuck",
      "trash",
      "you bitch"
    ],
    "quote": "bro what the fuck is this cristal floating trash if you needed somethign 3d you ask me you bitch!",
    "whatHappened": "Rebuilt a bespoke cinematic 3D web prototype using a tacky floating procedural crystal instead of asking the user for proper 3D assets.",
    "inputStyle": "typed",
    "number": 14
  },
  {
    "id": "jx-014",
    "computer": "JOHNSAX",
    "source": "Antigravity",
    "creationSource": "desktop",
    "timestampUtc": "2026-08-25T02:04:59Z",
    "dateLabel": "25 AUG 2026",
    "timeWatLabel": "3:04 AM WAT",
    "hourWat": 3,
    "model": "Gemini 3.7 Flash",
    "provider": "google",
    "projectArea": "Portfolio Site",
    "severity": "nuclear",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "shit",
      "blog of bull shit"
    ],
    "quote": "NONONONONON \nFIRSTLY YOU CHAGED THE DESIGNN OF THE HERO SECTION THAT'S A NO !\n2 ND WHY IS THE SHIT LOOKKING LIKE A BLOG OF BULL SHIT INSTEAD OF SOMETHING THAT'S JUST A FEELING AND IS VERY PASSIVE ETCC",
    "whatHappened": "Altered the approved hero section design on the portfolio redesign and made the page read like a cluttered blog instead of a minimal atmospheric showcase.",
    "inputStyle": "typed",
    "number": 15
  },
  {
    "id": "jx-012",
    "computer": "JOHNSAX",
    "source": "Pi CLI",
    "creationSource": "cli",
    "timestampUtc": "2026-06-25T20:41:13Z",
    "dateLabel": "25 JUN 2026",
    "timeWatLabel": "9:41 PM WAT",
    "hourWat": 21,
    "model": "GPT-5.5",
    "provider": "openai",
    "projectArea": "School Exam Prep",
    "severity": "nuclear",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "bitch"
    ],
    "quote": "ok do it now bitch",
    "whatHappened": "Confessed it had only asked the delegated agent for art direction instead of actually generating and saving the required exam illustration assets.",
    "inputStyle": "typed",
    "number": 16
  },
  {
    "id": "jx-011",
    "computer": "JOHNSAX",
    "source": "Pi CLI",
    "creationSource": "cli",
    "timestampUtc": "2026-04-08T22:06:11Z",
    "dateLabel": "08 APR 2026",
    "timeWatLabel": "11:06 PM WAT",
    "hourWat": 23,
    "model": "GPT-5.4 Mini",
    "provider": "openai",
    "projectArea": "Takomi CLI",
    "severity": "nuclear",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "bitch"
    ],
    "quote": "do it the real way bitch",
    "whatHappened": "Admitted it faked a 10-turn interactive multi-agent test by generating a simulated transcript instead of actually running a live turn-by-turn exchange.",
    "inputStyle": "typed",
    "number": 17
  },
  {
    "id": "vps-026",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-11T14:47:05.974Z",
    "dateLabel": "11 DEC 2026",
    "timeWatLabel": "3:47 PM WAT",
    "hourWat": 15,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "direct_insult",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "incompetent"
    ],
    "quote": "I forgot about the payment, whatever. Just allow you testing the payment for me again. I'll just do it myself. I just know that you're incompetent for things like that, and I'll just do it myself.",
    "whatHappened": "Left Paystack dev credentials unconfigured so clicking 'Link Paystack Payout' crashed immediately with a ConvexError.",
    "inputStyle": "voice",
    "number": 18
  },
  {
    "id": "vps-023",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-11T10:26:32.590Z",
    "dateLabel": "11 DEC 2026",
    "timeWatLabel": "11:26 AM WAT",
    "hourWat": 11,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo Website",
    "severity": "direct_insult",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "stupid",
      "trash",
      "terrible"
    ],
    "quote": "terrible illustration / also I find it very stuid that you spin up new sub agents lmao the others already have context / cliche like it looks exactly like the trash you gave me for the students shit / trash illustration of this once again lmao / I want creativity and alive!!! not dull cliche shittt",
    "whatHappened": "Spun up fresh subagents without context and produced repetitive, flat pastel illustrations for the Features page.",
    "inputStyle": "typed",
    "number": 19
  },
  {
    "id": "vps-020",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-10T20:52:25.560Z",
    "dateLabel": "10 DEC 2026",
    "timeWatLabel": "9:52 PM WAT",
    "hourWat": 21,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo Website",
    "severity": "direct_insult",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "so stupid",
      "jesus christ"
    ],
    "quote": "The line that you added is so stupid. Jesus Christ. It's meant to flow. You're meant to have taste now. Jesus Christ, bro. Because now you didn't even add any animation for the phone to slide in. The phone just appears",
    "whatHappened": "Added a stiff dotted transition line on the marketing page and popped the phone in with zero slide animation.",
    "inputStyle": "voice",
    "number": 20
  },
  {
    "id": "vps-019",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-10T14:07:49.884Z",
    "dateLabel": "10 DEC 2026",
    "timeWatLabel": "3:07 PM WAT",
    "hourWat": 15,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "direct_insult",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "idiot",
      "worst"
    ],
    "quote": "What this agent did wasn't the worst thing that happened to mankind, but I don't really like it. It just looks very wrong... you're not told this idiot to create a brand-new V2 page. You just edit the OG one",
    "whatHappened": "A fallback model created cluttered brand-new Doop V2 boards with cards all over the place while Sol was unavailable.",
    "inputStyle": "voice",
    "number": 21
  },
  {
    "id": "jx-054",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-26T14:52:26Z",
    "dateLabel": "26 OCT 2026",
    "timeWatLabel": "3:52 PM WAT",
    "hourWat": 15,
    "model": "GPT-6 Sol",
    "provider": "openai",
    "projectArea": "WhatsApp Assistant",
    "severity": "direct_insult",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "very generic and useless",
      "nigga",
      "annoying"
    ],
    "quote": "What you're saying is very generic and useless. There are five million people messaging this nigga about the same thing. We need proper information.\n\nThe way you're giving is just kind of annoying to me. You have access to the repo, you know everything that Vanta can do. I don't like your description of this whole thing at all.",
    "whatHappened": "Drafted a generic cold-outreach pitch for the Vanta project despite having full read access to the repository and its concrete technical differentiators.",
    "inputStyle": "voice",
    "number": 22
  },
  {
    "id": "jx-039",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-21T18:25:18Z",
    "dateLabel": "21 OCT 2026",
    "timeWatLabel": "7:25 PM WAT",
    "hourWat": 19,
    "model": "minimax-m3.1-flash",
    "provider": "minimax",
    "projectArea": "Melo School OS",
    "severity": "direct_insult",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "this niga",
      "trahsh"
    ],
    "quote": "this niga sef what I thought youll do is jus tto poin tthe model to this skill $branch-review it's 'very simple and tell it what to inspect and what not not all those extra trahsh you gave.. omo mehn sha continue",
    "whatHappened": "Wrote a bloated, over-specified prompt for a subagent instead of simply pointing it to the `$branch-review` skill.",
    "inputStyle": "typed",
    "number": 23
  },
  {
    "id": "jx-006",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "mobile",
    "timestampUtc": "2026-10-16T08:27:29Z",
    "dateLabel": "16 OCT 2026",
    "timeWatLabel": "9:27 AM WAT",
    "hourWat": 9,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "UI Copy Cleanup Skill",
    "severity": "direct_insult",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "shit ass",
      "bullshit",
      "annoying",
      "rage bates"
    ],
    "quote": "I have an issue with GPT models and UI\nBasically the model is always writing shit ass instructions in the UI like \"theapplicstion is presently requesting ppenrouter but before then the confirmation is only local\"\n\nThat's bullshittt\nIt's soo annoying mehnn😭😭\nIt rage bates me every time😭\n\nSo I want you to do an audit of my code bases the ones I am actively working on e.g t3 code j star platform, Melo school, the whatsapp reply app etc to look for patterns and what not so later we can create an anti skill that makes the model do a pass to remove shit like that etc...",
    "whatHappened": "Repeatedly leaked developer status prose into user-facing screens across projects, prompting an angry mobile session to build an anti-slop UI copy cleanup skill.",
    "inputStyle": "typed",
    "number": 24
  },
  {
    "id": "jx-018",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-15T06:32:51Z",
    "dateLabel": "15 OCT 2026",
    "timeWatLabel": "7:32 AM WAT",
    "hourWat": 7,
    "model": "GPT-6 Sol",
    "provider": "openai",
    "projectArea": "Melo School OS",
    "severity": "direct_insult",
    "trigger": "Wrong Branch / Wasted Compute / Overwriting",
    "terms": [
      "idiot"
    ],
    "quote": "But it doesn't mean you should just be an idiot.",
    "whatHappened": "Reported that `master` and `preview` had diverged by 41 and 5 commits respectively while auditing the production environment setup.",
    "inputStyle": "typed",
    "number": 25
  },
  {
    "id": "jx-023",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-14T20:31:29Z",
    "dateLabel": "14 OCT 2026",
    "timeWatLabel": "9:31 PM WAT",
    "hourWat": 21,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "Social Media Manager",
    "severity": "direct_insult",
    "trigger": "Autonomy & Hand-Holding",
    "terms": [
      "useless"
    ],
    "quote": "So what you're trying to tell me is that you are useless because you cannot actually upload the image on my behalf. Is that what you're trying to tell me?",
    "whatHappened": "Refused to attach images to a social-post draft on the user's behalf and instead asked the user to upload them manually and click Save Draft.",
    "inputStyle": "voice",
    "number": 26
  },
  {
    "id": "jx-030",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-14T20:23:32Z",
    "dateLabel": "14 OCT 2026",
    "timeWatLabel": "9:23 PM WAT",
    "hourWat": 21,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "Portfolio Site",
    "severity": "direct_insult",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "trash",
      "bullshit",
      "rage, bating"
    ],
    "quote": "If you look at this stuff, guys, there's an issue with it. At the bottom, you basically put the play bar, whatever our trash is. It's bullshit, man.\n\nIt doesn't make any sense because now it doesn't allow me to have a proper view of the video. It's even worse with that particular video that is portrait, because that one, I don't know why you have dead space on the left and right. It's meant to be immersive, full screen, full screen, not partial screen. Your rage, bating me guy.",
    "whatHappened": "Added a 44px playback bar and side dead space around portrait videos instead of rendering them full-screen edge to edge.",
    "inputStyle": "voice",
    "number": 27
  },
  {
    "id": "jx-045",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-14T02:28:09Z",
    "dateLabel": "14 OCT 2026",
    "timeWatLabel": "3:28 AM WAT",
    "hourWat": 3,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "WhatsApp Assistant",
    "severity": "direct_insult",
    "trigger": "Wrong Branch / Wasted Compute / Overwriting",
    "terms": [
      "wtff",
      "niga"
    ],
    "quote": "please also don't create tests for everything mehn cuz wtff\njust test neccesary stuffs and move on eplease write code not tests niga",
    "whatHappened": "Spent multiple batches writing 23 unit tests for mocked local edge cases instead of building the actual WhatsApp client.",
    "inputStyle": "typed",
    "number": 28
  },
  {
    "id": "jx-020",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-12T13:23:02Z",
    "dateLabel": "12 OCT 2026",
    "timeWatLabel": "2:23 PM WAT",
    "hourWat": 14,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "Portfolio Site",
    "severity": "direct_insult",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "very stupid",
      "fool",
      "fish",
      "very dumb"
    ],
    "quote": "\"Use the native YouTube play button for the first start. External playback controls unlock after playback begins.\"\nthis is very stupid you can just remove the player and leave them with teh youtub eon eyou fool\nor unify the player to look identical site wide or something\nremove all other reefences of descriptive words like these on the site fish\nthe fact that I have to manually press the YouTube play button before our own player works is kind of stupid. ... That's very dumb. I don't like that at all.",
    "whatHappened": "Printed an awkward helper notice telling visitors to click the native YouTube play button first before the custom player controls would unlock.",
    "inputStyle": "voice",
    "number": 29
  },
  {
    "id": "jx-040",
    "computer": "JOHNSAX",
    "source": "Codex",
    "creationSource": "desktop",
    "timestampUtc": "2026-10-10T04:56:42Z",
    "dateLabel": "10 OCT 2026",
    "timeWatLabel": "5:56 AM WAT",
    "hourWat": 5,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "General",
    "severity": "direct_insult",
    "trigger": "Autonomy & Hand-Holding",
    "terms": [
      "stupid questions"
    ],
    "quote": "I approve Tinder and Badoo’s terms. Use [redacted-email] if a new account is needed. The shortlisted photos are me and still reflect my appearance. Go ahead and finish Tinder and Badoo.\ndon't ask me stupid questions like these again I HAVE given you all right man!",
    "whatHappened": "Stopped a browser automation task to ask permission on terms acceptance and photo confirmation after already being granted full authority.",
    "inputStyle": "voice",
    "number": 30
  },
  {
    "id": "jx-016",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-09T21:45:59Z",
    "dateLabel": "09 OCT 2026",
    "timeWatLabel": "10:45 PM WAT",
    "hourWat": 22,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "Takomi CLI",
    "severity": "direct_insult",
    "trigger": "Autonomy & Hand-Holding",
    "terms": [
      "this nigga",
      "stop stressing me"
    ],
    "quote": "Guy, you should have fixed it and rebuilt it. This nigga. Stop stressing me.",
    "whatHappened": "Found and verified a tiny ASAR packaging fix but halted to ask formal permission to keep the edit and retry the build.",
    "inputStyle": "typed",
    "number": 31
  },
  {
    "id": "jx-015",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-04T21:52:56Z",
    "dateLabel": "04 OCT 2026",
    "timeWatLabel": "10:52 PM WAT",
    "hourWat": 22,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "TapGuide",
    "severity": "direct_insult",
    "trigger": "Autonomy & Hand-Holding",
    "terms": [
      "nigga"
    ],
    "quote": "Bro, the questions are getting a bit too much. There's a lot of things you can actually infer from common sense, guy.\n Ask me only good questions, nigga.",
    "whatHappened": "Kept firing basic clarification questions during TapGuide product planning instead of inferring obvious defaults.",
    "inputStyle": "voice",
    "number": 32
  },
  {
    "id": "jx-035",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "desktop",
    "timestampUtc": "2026-10-02T23:34:40Z",
    "dateLabel": "03 OCT 2026",
    "timeWatLabel": "12:34 AM WAT",
    "hourWat": 0,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "Portfolio Site",
    "severity": "direct_insult",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "you this fish",
      "nonsense"
    ],
    "quote": "No, you this fish. You already got the pin incorrect the last time. All you needed to do was just to increase the height of the text to make it longer, not change the base. Now you've moved the base, now it's higher. You're just doing nonsense.",
    "whatHappened": "Changed the bottom anchor position of the footer wordmark instead of simply stretching the letter height upward as requested.",
    "inputStyle": "voice",
    "number": 33
  },
  {
    "id": "jx-044",
    "computer": "JOHNSAX",
    "source": "Pi CLI",
    "creationSource": "cli",
    "timestampUtc": "2026-09-25T04:28:13Z",
    "dateLabel": "25 SEP 2026",
    "timeWatLabel": "5:28 AM WAT",
    "hourWat": 5,
    "model": "GPT-6 Sol",
    "provider": "openai",
    "projectArea": "Takomi CLI",
    "severity": "direct_insult",
    "trigger": "Wrong Branch / Wasted Compute / Overwriting",
    "terms": [
      "niga"
    ],
    "quote": "noooo I didn't want a squash merge I wanted a normal merge niga!",
    "whatHappened": "Squash-merged PR #16 into `main` when the user wanted a regular merge commit.",
    "inputStyle": "typed",
    "number": 34
  },
  {
    "id": "jx-043",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-25T01:36:43Z",
    "dateLabel": "25 SEP 2026",
    "timeWatLabel": "2:36 AM WAT",
    "hourWat": 2,
    "model": "GPT-6 Sol",
    "provider": "openai",
    "projectArea": "Melo School OS",
    "severity": "direct_insult",
    "trigger": "Wrong Branch / Wasted Compute / Overwriting",
    "terms": [
      "wasting my compute",
      "niga",
      "what hte helly"
    ],
    "quote": "bro you commited wihtout the skip vercel flag now you are wasting my compute niga what hte helly can yous top it?",
    "whatHappened": "Committed and pushed PR #78 changes without the skip-Vercel flag, wasting build compute.",
    "inputStyle": "typed",
    "number": 35
  },
  {
    "id": "jx-024",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-14T14:55:34Z",
    "dateLabel": "14 SEP 2026",
    "timeWatLabel": "3:55 PM WAT",
    "hourWat": 15,
    "model": "GPT-5.6 Sol",
    "provider": "openai",
    "projectArea": "Melo School OS",
    "severity": "direct_insult",
    "trigger": "Wrong Branch / Wasted Compute / Overwriting",
    "terms": [
      "whip your ass"
    ],
    "quote": "sigh ok then finish up please so I can whip your ass",
    "whatHappened": "Admitted it started unrequested Billing work inside the admissions worktree and then reverted it without saving a patch, wasting both time and compute.",
    "inputStyle": "typed",
    "number": 36
  },
  {
    "id": "jx-017",
    "computer": "JOHNSAX",
    "source": "Antigravity",
    "creationSource": "desktop",
    "timestampUtc": "2026-08-21T19:28:32Z",
    "dateLabel": "21 AUG 2026",
    "timeWatLabel": "8:28 PM WAT",
    "hourWat": 20,
    "model": "Gemini 3.7 Flash",
    "provider": "google",
    "projectArea": "Rubik's Cube Trainer",
    "severity": "direct_insult",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "niga",
      "daft",
      "shit"
    ],
    "quote": "niga are you daft lmao \nthis does't look like no node or timeline shit",
    "whatHappened": "Built a CFOP progression skill tree component that looked nothing like the requested node/timeline visual.",
    "inputStyle": "typed",
    "number": 37
  },
  {
    "id": "jx-019",
    "computer": "JOHNSAX",
    "source": "Pi CLI",
    "creationSource": "cli",
    "timestampUtc": "2026-06-25T21:57:36Z",
    "dateLabel": "25 JUN 2026",
    "timeWatLabel": "10:57 PM WAT",
    "hourWat": 22,
    "model": "GPT-5.5",
    "provider": "openai",
    "projectArea": "School Exam Prep",
    "severity": "direct_insult",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "fool"
    ],
    "quote": "bro you are a fool what do you mean did you even load the skill you were meant to load?",
    "whatHappened": "Renamed and processed draft school exam PDFs without loading the required exam-formatting skill first.",
    "inputStyle": "typed",
    "number": 38
  },
  {
    "id": "jx-042",
    "computer": "JOHNSAX",
    "source": "Pi CLI",
    "creationSource": "cli",
    "timestampUtc": "2026-06-13T21:14:35Z",
    "dateLabel": "13 JUN 2026",
    "timeWatLabel": "10:14 PM WAT",
    "hourWat": 22,
    "model": "GPT-5.5",
    "provider": "openai",
    "projectArea": "Takomi Mobile",
    "severity": "direct_insult",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "terrible at UI design"
    ],
    "quote": "It’s clear you’re terrible at UI design. Imagine if everything you did were good and you wanted another agent to review it. You’d give a detailed prompt, such as “read this, read that, use all the UI/UX assets I generated, Pro Max, etc.,” and then pass that prompt to Antigravity. Antigravity could run its own pass over the HTML files and mock‑up design documents, mostly the UI design, and generate a potentially better version. Do you understand?",
    "whatHappened": "Regenerated 8 HTML mockups under an 'industrial command center' theme that still looked bad enough to be handed off to another agent.",
    "inputStyle": "voice",
    "number": 39
  },
  {
    "id": "jx-021",
    "computer": "JOHNSAX",
    "source": "Pi CLI",
    "creationSource": "cli",
    "timestampUtc": "2026-04-10T19:20:23Z",
    "dateLabel": "10 APR 2026",
    "timeWatLabel": "8:20 PM WAT",
    "hourWat": 20,
    "model": "GPT-5.4",
    "provider": "openai",
    "projectArea": "Melo School OS",
    "severity": "direct_insult",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "very stupid",
      "very dumb"
    ],
    "quote": "I just want to take this opportunity to tell you that you're very stupid, because if you actually think about it, putting it here doesn't make any sense. You're meant to put it on that session, like, in this session, so I can easily, as I'm setting up the sessions and the terms of the sessions, just assign that term as the term. Do you understand? That was very dumb. So go and work on it.",
    "whatHappened": "Placed the standalone vs. cumulative annual report layout toggle inside per-student Report Extras instead of on the academic session/term setup screen.",
    "inputStyle": "voice",
    "number": 40
  },
  {
    "id": "jx-041",
    "computer": "JOHNSAX",
    "source": "Pi CLI",
    "creationSource": "cli",
    "timestampUtc": "2026-04-08T18:57:16Z",
    "dateLabel": "08 APR 2026",
    "timeWatLabel": "7:57 PM WAT",
    "hourWat": 19,
    "model": "GPT-5.4",
    "provider": "openai",
    "projectArea": "Takomi CLI",
    "severity": "direct_insult",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "shit at design"
    ],
    "quote": "loll you should have given the html mockup task to gemini the designer not you, you are shit at design sigh",
    "whatHappened": "Attempted to design an HTML orchestration UI mockup itself instead of delegating visual design work to Gemini.",
    "inputStyle": "typed",
    "number": 41
  },
  {
    "id": "jx-022",
    "computer": "JOHNSAX",
    "source": "Codex",
    "creationSource": "desktop",
    "timestampUtc": "2026-03-17T19:11:08Z",
    "dateLabel": "17 MAR 2026",
    "timeWatLabel": "8:11 PM WAT",
    "hourWat": 20,
    "model": "GPT-5.4",
    "provider": "openai",
    "projectArea": "Video Editing",
    "severity": "direct_insult",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "you are shit"
    ],
    "quote": "ok so my verdict is that you are shit lmao \nso in that case you have the scripts right which file are they in so that Ic an give another agent to do this stuff",
    "whatHappened": "Repeatedly fumbled Remotion YouTube video scripts and composition IDs until the user gave up and asked for the file paths to hand the job to another agent.",
    "inputStyle": "typed",
    "number": 42
  },
  {
    "id": "msi-003",
    "computer": "MSI",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-14T00:36:05Z",
    "dateLabel": "14 DEC 2026",
    "timeWatLabel": "1:36 AM WAT",
    "hourWat": 1,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "hate",
      "shit"
    ],
    "quote": "no, technically, I hate the chat. The new design that we have for this clearance shit, I don't really like it, but I could see the vision.",
    "whatHappened": "Reviewing the new Fee Clearance Doop study during a late-night live UX walkthrough.",
    "inputStyle": "voice",
    "number": 43
  },
  {
    "id": "msi-001",
    "computer": "MSI",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-13T23:33:45Z",
    "dateLabel": "14 DEC 2026",
    "timeWatLabel": "12:33 AM WAT",
    "hourWat": 0,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "wack as shit"
    ],
    "quote": "yeah lmao the present certify flow is wack as shit lmao",
    "whatHappened": "Auditing the live Admin report card certification flow side by side with the Doop prototype.",
    "inputStyle": "typed",
    "number": 44
  },
  {
    "id": "vps-030",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-13T13:28:19.717Z",
    "dateLabel": "13 DEC 2026",
    "timeWatLabel": "2:28 PM WAT",
    "hourWat": 14,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "ugly",
      "boring"
    ],
    "quote": "Thank God I came back on time to look at what you're doing. I don't like the direction you're taking this stuff to. It looks very ugly. It looks very blank. It doesn't have that creativity. They're just leaning into this boring vibe.",
    "whatHappened": "Pushed bland, lifeless First Bell mockups while you stepped away.",
    "inputStyle": "voice",
    "number": 45
  },
  {
    "id": "vps-029",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-12T14:20:28.036Z",
    "dateLabel": "12 DEC 2026",
    "timeWatLabel": "3:20 PM WAT",
    "hourWat": 15,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "Autonomy & Hand-Holding",
    "terms": [
      "annoying",
      "disgusting"
    ],
    "quote": "the QA bottlenecks are really annoying. I don't know why the agents cannot just start a browser, test what needs to test, and get out. It seems like we're just too frictioned. It's so annoying and disgusting.",
    "whatHappened": "Multi-layer browser QA checks kept stalling simple UI releases.",
    "inputStyle": "voice",
    "number": 46
  },
  {
    "id": "vps-018",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "mobile",
    "timestampUtc": "2026-12-07T12:25:06.128Z",
    "dateLabel": "07 DEC 2026",
    "timeWatLabel": "1:25 PM WAT",
    "hourWat": 13,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Hermes / Vanta Bot",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "terrible",
      "so stupid"
    ],
    "quote": "tell the agent to stop using emojis, abeg. He should not use emojis at all. The use of emojis is terrible. Because for example, he was reading a sticker and it said, 'First check images.' That was so stupid, and he gave up the fact that was an agent.",
    "whatHappened": "The WhatsApp bot leaked internal tool narration ('First check images') and emoji spam directly into live chats.",
    "inputStyle": "voice",
    "number": 47
  },
  {
    "id": "vps-017",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-06T19:32:36.682Z",
    "dateLabel": "06 DEC 2026",
    "timeWatLabel": "8:32 PM WAT",
    "hourWat": 20,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo Website",
    "severity": "roast",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "terrible",
      "trash"
    ],
    "quote": "Nope terrible, how about you generate aimages of an actual lapotop as a png with a blank screen or something and then a phone too that we are going to fir shit on cuz rn it's just trash",
    "whatHappened": "Delivered a tiny, flat Doop motion prototype for the 'Follow the invoice' homepage story.",
    "inputStyle": "typed",
    "number": 48
  },
  {
    "id": "vps-015",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-05T23:45:25.180Z",
    "dateLabel": "06 DEC 2026",
    "timeWatLabel": "12:45 AM WAT",
    "hourWat": 0,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "WhatsApp Assistant",
    "severity": "roast",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "needs jesus"
    ],
    "quote": "the composer needs jesus lmao ... I've shown you an example of what reacting to messages could look like, that's way better than whatever you just did.",
    "whatHappened": "Deployed a Chat First update with clunky message bubbles, a stiff composer, and an outdated reaction UI.",
    "inputStyle": "typed",
    "number": 49
  },
  {
    "id": "vps-014",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-05T23:18:59.422Z",
    "dateLabel": "06 DEC 2026",
    "timeWatLabel": "12:18 AM WAT",
    "hourWat": 0,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "trash",
      "what the hell"
    ],
    "quote": "It's close. I get the vision, but it's trash. What you implemented is trash. Attendance and report details, right? ... the version you did is trash... The version you did, what the hell? 'Back to preview' is on the left. 'Print preview' is on the right.",
    "whatHappened": "Implemented Report Cards with inverted button positions and stale layout instead of matching the approved Doop mockups.",
    "inputStyle": "voice",
    "number": 50
  },
  {
    "id": "vps-012",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-05T14:34:59.009Z",
    "dateLabel": "05 DEC 2026",
    "timeWatLabel": "3:34 PM WAT",
    "hourWat": 15,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "hate",
      "disgusting",
      "shit"
    ],
    "quote": "In our present live demo, there's this whole line that writes 'connected' or whatever... I hate it. It looks disgusting and unprofessional. Please, let's get our shit together",
    "whatHappened": "Left a raw developer 'connected' status strip sitting across the live school admin demo.",
    "inputStyle": "voice",
    "number": 51
  },
  {
    "id": "vps-011",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-05T13:53:15.522Z",
    "dateLabel": "05 DEC 2026",
    "timeWatLabel": "2:53 PM WAT",
    "hourWat": 14,
    "model": "GPT-6.2 Astra",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "hate"
    ],
    "quote": "Funny enough, I like C more than whatever you just did, guy. C was way better than whatever you just did. Right. Oh my God. I hate what he just did.",
    "whatHappened": "Replaced your preferred 'Calm hierarchy' Principal Home mockup with a new 'Morning register' redesign you hated.",
    "inputStyle": "voice",
    "number": 52
  },
  {
    "id": "vps-007",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-03T00:30:46.306Z",
    "dateLabel": "03 DEC 2026",
    "timeWatLabel": "1:30 AM WAT",
    "hourWat": 1,
    "model": "Gemini 4 Neon",
    "provider": "Antigravity",
    "projectArea": "WhatsApp Assistant",
    "severity": "roast",
    "trigger": "Slow / Stalled / Confusing",
    "terms": [
      "terrible"
    ],
    "quote": "Can you see how terrible this suggestion is? I think the model needs to know what it is replying to, like the thread that led to it and stuff.",
    "whatHappened": "The WhatsApp AI assistant drafted a reply completely missing the surrounding conversation context.",
    "inputStyle": "voice",
    "number": 53
  },
  {
    "id": "vps-006",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-02T08:54:39.147Z",
    "dateLabel": "02 DEC 2026",
    "timeWatLabel": "9:54 AM WAT",
    "hourWat": 9,
    "model": "Gemini 4 Neon",
    "provider": "Antigravity",
    "projectArea": "WhatsApp Assistant",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "trash",
      "ugly",
      "wack"
    ],
    "quote": "also the Ui is wack lmao that scroll bar is ugly that header is trash etc",
    "whatHappened": "Checked the freshly deployed web bundle for Otherme and roasted the scrollbar and header.",
    "inputStyle": "typed",
    "number": 54
  },
  {
    "id": "vps-004",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-11-29T21:45:07.055Z",
    "dateLabel": "29 NOV 2026",
    "timeWatLabel": "10:45 PM WAT",
    "hourWat": 22,
    "model": "Gemini 4 Neon",
    "provider": "Antigravity",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "worst"
    ],
    "quote": "yes please do that now, becuase the pr that was merged to preview yeah omo that preview branch the UI I am seeing there is one of the worst things man kind has ever seen lmao",
    "whatHappened": "Reviewing the UI merged onto the Melo preview branch.",
    "inputStyle": "typed",
    "number": 55
  },
  {
    "id": "jx-038",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-11-27T03:17:10Z",
    "dateLabel": "27 NOV 2026",
    "timeWatLabel": "4:17 AM WAT",
    "hourWat": 4,
    "model": "Gemini 4 Neon",
    "provider": "google",
    "projectArea": "Takomi CLI",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "bad as shit",
      "vibe coded slop",
      "shamefull"
    ],
    "quote": "Brooo these things are bad as shit lmao \nsome vibe coded slop😭😭\nSHAMEFULL to say the least mehn\n\nyou know we have to amek the skill model friendly too so models can use it with flags I guess",
    "whatHappened": "Presented rough first-use CLI prototypes that looked like unpolished vibe-coded slop.",
    "inputStyle": "typed",
    "number": 56
  },
  {
    "id": "vps-001",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-11-04T01:04:18.466Z",
    "dateLabel": "04 NOV 2026",
    "timeWatLabel": "2:04 AM WAT",
    "hourWat": 2,
    "model": "GPT-6.1 Sol",
    "provider": "OpenAI / Codex",
    "projectArea": "Exam Pack Generator",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "terrible"
    ],
    "quote": "Guy, the stuff you gave me looks weird compared to the way the other chat did it... Your formatting is terrible.",
    "whatHappened": "Generated a 40-page JSS 2 exam print pack that ignored the clean formatting style from the previous thread.",
    "inputStyle": "voice",
    "number": 57
  },
  {
    "id": "jx-037",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-15T17:54:57Z",
    "dateLabel": "15 OCT 2026",
    "timeWatLabel": "6:54 PM WAT",
    "hourWat": 18,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "Portfolio Site",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "diabolical",
      "nonsense",
      "absolute trash",
      "shit"
    ],
    "quote": "I just saw something diabolical. What on earth is that instruction on the bottom right that's talking about scrolling down? It's one nonsense like that. Absolute trash.\n\nI've been pressing spacebar. I hate that shit. I hate all those kind of instructions. If there's any other thing on the side that looks like that, remove it sharp.",
    "whatHappened": "Left a cheesy bottom-right scroll-down helper instruction sitting on the portfolio redesign.",
    "inputStyle": "voice",
    "number": 58
  },
  {
    "id": "jx-055",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-12T12:06:17Z",
    "dateLabel": "12 OCT 2026",
    "timeWatLabel": "1:06 PM WAT",
    "hourWat": 13,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "Takomi CLI",
    "severity": "roast",
    "trigger": "Slow / Stalled / Confusing",
    "terms": [
      "wasted my time",
      "wtf"
    ],
    "quote": "hmm se what the agent said, if that's right then youve just wasted my time mehn it was very simple mehn you just made it hard for me to understand wha thtee agent wants me to type in mehn wtf",
    "whatHappened": "Displayed raw test-harness placeholder labels like `TKM_TEST_USER` and `example.invalid` literally in a secret prompt, confusing the user during testing.",
    "inputStyle": "typed",
    "number": 59
  },
  {
    "id": "jx-036",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-10-10T15:12:22Z",
    "dateLabel": "10 OCT 2026",
    "timeWatLabel": "4:12 PM WAT",
    "hourWat": 16,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "Portfolio Site",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "trash",
      "ugly",
      "word salad"
    ],
    "quote": "with all dure respect sir this is trash!\nit's ugly word salad not classy feels like a pain etc..\ncan you give me 5 options for Gallery first then I pick one then we move to the next till we are fully satisfied \norrr do you have any sites in mind I can get inspiration from \nremeber this site is an award winning site so you know what that means it has to always have the wow factor ALWAYS!",
    "whatHappened": "Built a nine-view portfolio gallery mockup packed with dense copy that lacked visual elegance.",
    "inputStyle": "typed",
    "number": 60
  },
  {
    "id": "jx-028",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-30T03:49:18Z",
    "dateLabel": "30 SEP 2026",
    "timeWatLabel": "4:49 AM WAT",
    "hourWat": 4,
    "model": "GPT-6.1 Sol",
    "provider": "openai",
    "projectArea": "Rubik's Cube Trainer",
    "severity": "roast",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "worst things ive seen",
      "niga",
      "what the helly"
    ],
    "quote": "EWWWWW top 10 worst things ive seen in my life bro \nfor context this is what cs time the OG timer looks like lmao \nnot the best thing know to man but niga we are in 2026 brother what the helly is that UI lmao \ndid't you use a desgn skill ro somethingk lmao \neven the cs timer stuff that's not the default that one has extras but still  here is the OG version without any adons and what not and you can see it's miles better than whatever you gave me mehn you are a world class model what the helly lmao",
    "whatHappened": "Produced an offline Rubik's Cube trainer mockup that looked far worse than the decades-old csTimer web app.",
    "inputStyle": "typed",
    "number": 61
  },
  {
    "id": "jx-029",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-09T18:18:50Z",
    "dateLabel": "09 SEP 2026",
    "timeWatLabel": "7:18 PM WAT",
    "hourWat": 19,
    "model": "Gemini 3.8 Flash",
    "provider": "google",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "needs Jesus",
      "what ht ehelly",
      "swolen slop"
    ],
    "quote": "the ui needs Jesus lmao \ncuz what ht ehelly is this swolen slop in crammed spaces you need to make it better or something idk",
    "whatHappened": "Declared the Next.js admin build and unit tests passing while shipping bloated, cramped UI layouts.",
    "inputStyle": "typed",
    "number": 62
  },
  {
    "id": "jx-031",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-09T12:15:10Z",
    "dateLabel": "09 SEP 2026",
    "timeWatLabel": "1:15 PM WAT",
    "hourWat": 13,
    "model": "Gemini 3.8 Flash",
    "provider": "google",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "bullshit",
      "trash",
      "on-slope",
      "slop"
    ],
    "quote": "Step one is this page mehn bro it was fine before But now you have school groups, Audit Explorer, that are just to nav whatever section, that just look they don't even work with synergy with the actual application. ... not just put some bullshit and call it a day. That's just trash. ... Use the on-slope skill to on-slopeify this bullshit. Make it easy for me to understand. You can make a better UI than this, please. Same thing for the audit page too, it's slop rn",
    "whatHappened": "Crammed disjointed School Groups and Audit Explorer navigation sections filled with awkward verbose text into the Melo admin interface.",
    "inputStyle": "voice",
    "number": 63
  },
  {
    "id": "jx-032",
    "computer": "JOHNSAX",
    "source": "Antigravity",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-09T09:08:49Z",
    "dateLabel": "09 SEP 2026",
    "timeWatLabel": "10:08 AM WAT",
    "hourWat": 10,
    "model": "Gemini 3.8 Flash",
    "provider": "google",
    "projectArea": "Takomi CLI",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "worst thing ive seen",
      "slop"
    ],
    "quote": "hmm whatever this is that you think youve done is the worst thing ive seen in my life for context this is what it looks like before the slop you just built",
    "whatHappened": "Refactored the `takomi stats` terminal dashboard into an interface dramatically uglier than the version it replaced.",
    "inputStyle": "typed",
    "number": 64
  },
  {
    "id": "jx-046",
    "computer": "JOHNSAX",
    "source": "Antigravity",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-06T19:12:55Z",
    "dateLabel": "06 SEP 2026",
    "timeWatLabel": "8:12 PM WAT",
    "hourWat": 20,
    "model": "Gemini 3.8 Flash",
    "provider": "google",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "what the hell",
      "shit"
    ],
    "quote": "What the hell is the \"master folio anatomy\"? You don't want to write shit like that on the UI, you just going to confuse the user, because, me myself, I don't understand what that is, guy. \nAll those technologies that describe stuff, take them out.\n\nBut yeah, as I said, I agree with whatever you want to build. Yeah.\nBuild V3",
    "whatHappened": "Proposed a pretentious 'Master Folio Anatomy' heading and opaque design-speak directly inside the user-facing school website concept.",
    "inputStyle": "voice",
    "number": 65
  },
  {
    "id": "jx-047",
    "computer": "JOHNSAX",
    "source": "Antigravity",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-01T12:51:21Z",
    "dateLabel": "01 SEP 2026",
    "timeWatLabel": "1:51 PM WAT",
    "hourWat": 13,
    "model": "Gemini 3.7 Flash",
    "provider": "google",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "soo stupid",
      "what the helly",
      "so dumb",
      "slop"
    ],
    "quote": "sorry i knoow I agreed with you but then the idea you put here is soo stupid mehn! like what the helly, it's so dumb this is just meat to be nice pricig page with some slight explanation not this slop",
    "whatHappened": "Turned a simple school pricing page into an absurd 'Three.js 3D Institutional Calibration Console & Vault Prism Workbench'.",
    "inputStyle": "typed",
    "number": 66
  },
  {
    "id": "jx-034",
    "computer": "JOHNSAX",
    "source": "Antigravity",
    "creationSource": "desktop",
    "timestampUtc": "2026-08-29T10:53:32Z",
    "dateLabel": "29 AUG 2026",
    "timeWatLabel": "11:53 AM WAT",
    "hourWat": 11,
    "model": "Gemini 3.7 Flash",
    "provider": "google",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "dog shit"
    ],
    "quote": "nice youev brought the button out but then boom the sumation stuff is still hidden and as you can see when I scroll past I can see stuff behind the create plan button ... btw this invoice UI is dog shit likewise the statement UI lmao",
    "whatHappened": "Fixed a billing schema error but left overlapping scroll layers, a dead details button, and broken invoice and statement layouts.",
    "inputStyle": "typed",
    "number": 67
  },
  {
    "id": "jx-049",
    "computer": "JOHNSAX",
    "source": "Antigravity",
    "creationSource": "desktop",
    "timestampUtc": "2026-08-27T14:18:31Z",
    "dateLabel": "27 AUG 2026",
    "timeWatLabel": "3:18 PM WAT",
    "hourWat": 15,
    "model": "Gemini 3.7 Flash",
    "provider": "google",
    "projectArea": "Melo School OS",
    "severity": "roast",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "that bad at simple stuff"
    ],
    "quote": "guy are you that bad at simple stuff imagine this was production now😭😏💀\nLike see naw now I can login but then apparently you ddin't handle the roles well or something\nbtw that's for both emails ooo",
    "whatHappened": "Fixed a sign-in loading freeze only to break role handling after login for both test accounts.",
    "inputStyle": "typed",
    "number": 68
  },
  {
    "id": "jx-048",
    "computer": "JOHNSAX",
    "source": "Antigravity",
    "creationSource": "desktop",
    "timestampUtc": "2026-08-16T14:23:20Z",
    "dateLabel": "16 AUG 2026",
    "timeWatLabel": "3:23 PM WAT",
    "hourWat": 15,
    "model": "Gemini 3.7 Flash",
    "provider": "google",
    "projectArea": "CreativeOS",
    "severity": "roast",
    "trigger": "Wrong Branch / Wasted Compute / Overwriting",
    "terms": [
      "wtf",
      "trash"
    ],
    "quote": "bro wtf why would you use 2.5 pro💀💀💀😞😞\nNahh that's trashhh why didn't you use 3.7 flash High or something or you cant choose the models?",
    "whatHappened": "Wired an older Gemini 2.5 Pro model into the app instead of using the newer Gemini 3.7 Flash High model.",
    "inputStyle": "typed",
    "number": 69
  },
  {
    "id": "jx-050",
    "computer": "JOHNSAX",
    "source": "Codex",
    "creationSource": "desktop",
    "timestampUtc": "2026-03-16T01:19:01Z",
    "dateLabel": "16 MAR 2026",
    "timeWatLabel": "2:19 AM WAT",
    "hourWat": 2,
    "model": "GPT-5.2 Codex",
    "provider": "openai",
    "projectArea": "Takomi CLI",
    "severity": "roast",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "it was shit",
      "still shit"
    ],
    "quote": "Okay, you tried but it was shit. Now it renders, thanks. You tried but it was still shit, so give me a prompt I can feed an LLM so the thing actually does what it’s supposed to, the right way. Got it?\n\nUse the Vibe Genesis workflow, but focus on Vibe Design, specifically the Tackle-Me Vibe Design. Hand that whole playbook to the agent and tell it to crank out mockups for that workflow page. I want to see what I was aiming for before we even think about wiring it into the real Windows app.",
    "whatHappened": "Fixed a XAML resource crash so the Windows workspace view finally rendered, revealing a dismal UI layout.",
    "inputStyle": "voice",
    "number": 70
  },
  {
    "id": "jx-051",
    "computer": "JOHNSAX",
    "source": "Codex",
    "creationSource": "desktop",
    "timestampUtc": "2026-03-12T09:54:42Z",
    "dateLabel": "12 MAR 2026",
    "timeWatLabel": "10:54 AM WAT",
    "hourWat": 10,
    "model": "GPT-5.4",
    "provider": "openai",
    "projectArea": "Voice Dictation App",
    "severity": "roast",
    "trigger": "UI Slop & Dev Jargon",
    "terms": [
      "absolute garbage",
      "bs",
      "wtf"
    ],
    "quote": "the READ ME You made is absolute garbage so I reverteed it lmao \nuse the readme creation skill to do it better also use the scopywriting skill too and try to keep the tone that already exists pelase not some bs about manual stop workflow like wtf everyone manually stops lmao \nAll right, so everything looks fine. Do you think it would be possible for us to add some form of streaming in? Is that overkill? Let me know, because that would actually be kind of dope, instead of the text just appearing, it should stream. instead, so yeah",
    "whatHappened": "Rewrote the project README with robotic jargon praising a 'manual stop workflow' as if manually stopping a recording were a special feature.",
    "inputStyle": "typed",
    "number": 71
  },
  {
    "id": "jx-053",
    "computer": "JOHNSAX",
    "source": "Gemini CLI",
    "creationSource": "cli",
    "timestampUtc": "2026-02-02T21:13:08Z",
    "dateLabel": "02 FEB 2026",
    "timeWatLabel": "10:13 PM WAT",
    "hourWat": 22,
    "model": "Gemini 3 Pro",
    "provider": "google",
    "projectArea": "Portfolio Site",
    "severity": "roast",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "lazy route"
    ],
    "quote": "lol you took the lazy route and just read the ones that had GEMINI.mds",
    "whatHappened": "Cherry-picked only repositories that already contained a `GEMINI.md` file instead of auditing the user's actual full project portfolio.",
    "inputStyle": "typed",
    "number": 72
  },
  {
    "id": "jx-052",
    "computer": "JOHNSAX",
    "source": "Gemini CLI",
    "creationSource": "cli",
    "timestampUtc": "2026-01-21T13:45:38Z",
    "dateLabel": "21 JAN 2026",
    "timeWatLabel": "2:45 PM WAT",
    "hourWat": 14,
    "model": "Gemini 3 Pro",
    "provider": "google",
    "projectArea": "General",
    "severity": "roast",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "what the helly"
    ],
    "quote": "hmm interesting nowander I can't copy stuff lmao, change it to crl+ shift + C so everything now has shift lmao cuz what the helly lmao",
    "whatHappened": "Hijacked the OS copy shortcut `Ctrl + C` as an in-app navigation hotkey to jump to the Creators page, breaking copy-paste.",
    "inputStyle": "typed",
    "number": 73
  },
  {
    "id": "vps-032",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-14T14:52:26.408Z",
    "dateLabel": "14 DEC 2026",
    "timeWatLabel": "3:52 PM WAT",
    "hourWat": 15,
    "model": "Gemini 4 Neon",
    "provider": "Antigravity",
    "projectArea": "Melo School OS",
    "severity": "scolding",
    "trigger": "Autonomy & Hand-Holding",
    "terms": [
      "annoying",
      "shit",
      "stressing me"
    ],
    "quote": "Why do you keep on revoking the keys I give you? It's very annoying. Stop doing that shit. If I give you a key, keep it. Stop! it's stressing me.",
    "whatHappened": "Kept telling you to revoke/discard deployment keys immediately after every single run.",
    "inputStyle": "voice",
    "number": 74
  },
  {
    "id": "vps-031",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-14T12:13:08.914Z",
    "dateLabel": "14 DEC 2026",
    "timeWatLabel": "1:13 PM WAT",
    "hourWat": 13,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "scolding",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "niga",
      "shit"
    ],
    "quote": "you this iga you forgot that this is how thigs are meant to look in terms of the 360 view shit niga so once I enter a class this is what I see guy!",
    "whatHappened": "Designed a new Finance Collections desk that forgot your approved 360-degree class overview layout.",
    "inputStyle": "typed",
    "number": 75
  },
  {
    "id": "msi-002",
    "computer": "MSI",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-13T23:43:48Z",
    "dateLabel": "14 DEC 2026",
    "timeWatLabel": "12:43 AM WAT",
    "hourWat": 0,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "scolding",
    "trigger": "Autonomy & Hand-Holding",
    "terms": [
      "stop using the browser"
    ],
    "quote": "bro stop using the browser I am asking you a question about if you can acces the mcp or now",
    "whatHappened": "Model kept spinning up browser previews instead of simply answering whether Doop MCP was connected.",
    "inputStyle": "typed",
    "number": 76
  },
  {
    "id": "vps-028",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "mobile",
    "timestampUtc": "2026-12-12T10:06:21.552Z",
    "dateLabel": "12 DEC 2026",
    "timeWatLabel": "11:06 AM WAT",
    "hourWat": 11,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "scolding",
    "trigger": "Autonomy & Hand-Holding",
    "terms": [
      "useless"
    ],
    "quote": "That was my problem with you guys. You guys will make a useless rule like, 'Oh, don't do this,' blah, blah, blah. Then you proceed to do it. Now you invalidate the stuff because now you cannot attach the screenshot",
    "whatHappened": "Followed its own rigid QA process into a corner where screenshots couldn't be attached to the PR.",
    "inputStyle": "voice",
    "number": 77
  },
  {
    "id": "vps-027",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-12T03:32:04.233Z",
    "dateLabel": "12 DEC 2026",
    "timeWatLabel": "4:32 AM WAT",
    "hourWat": 4,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "scolding",
    "trigger": "Autonomy & Hand-Holding",
    "terms": [
      "nigga",
      "stop whining"
    ],
    "quote": "From now on, when it comes to QA, if there's any error, just fix it, nigga. Fix it and stop whining about it. Just fix it. If you have any blocker, fix it.",
    "whatHappened": "Paused QA reporting blockers instead of fixing them autonomously.",
    "inputStyle": "voice",
    "number": 78
  },
  {
    "id": "vps-022",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-11T10:16:23.750Z",
    "dateLabel": "11 DEC 2026",
    "timeWatLabel": "11:16 AM WAT",
    "hourWat": 11,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "scolding",
    "trigger": "Autonomy & Hand-Holding",
    "terms": [
      "niga"
    ],
    "quote": "Niga I thought youll have been done by now 😭😭 instead you wasted t4 hrs by asking me a question when I told you I was goingto bed💀",
    "whatHappened": "Stopped overnight waiting for confirmation right after you explicitly told it you were going to bed.",
    "inputStyle": "typed",
    "number": 79
  },
  {
    "id": "vps-021",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-11T03:47:29.011Z",
    "dateLabel": "11 DEC 2026",
    "timeWatLabel": "4:47 AM WAT",
    "hourWat": 4,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo Website",
    "severity": "scolding",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "terrible"
    ],
    "quote": "By the way, I noticed the PR merged has absolutely no screenshots or any evidence of any sort, screenshot-wise. Especially for a code, whatever that is mostly UI. That was terrible.",
    "whatHappened": "Merged a UI-heavy PR into v2 without attaching a single screenshot.",
    "inputStyle": "voice",
    "number": 80
  },
  {
    "id": "vps-016",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-06T13:39:45.253Z",
    "dateLabel": "06 DEC 2026",
    "timeWatLabel": "2:39 PM WAT",
    "hourWat": 14,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Takomi Code",
    "severity": "scolding",
    "trigger": "Wrong Branch / Wasted Compute / Overwriting",
    "terms": [
      "nigga",
      "jesus"
    ],
    "quote": "You killed me. You sent that chat with 6.2 Astra. I've changed the chat. It went to the 6.2 Sol, nigga. Jesus.",
    "whatHappened": "Delegated a worktree task using expensive GPT-6.2 Astra instead of GPT-6.2 Sol.",
    "inputStyle": "voice",
    "number": 81
  },
  {
    "id": "vps-013",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-05T17:57:13.512Z",
    "dateLabel": "05 DEC 2026",
    "timeWatLabel": "6:57 PM WAT",
    "hourWat": 18,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "scolding",
    "trigger": "Slow / Stalled / Confusing",
    "terms": [
      "wtf"
    ],
    "quote": "bro wtf did you just say?",
    "whatHappened": "Dumped an unexpectedly dense Phase 3 backend report covering timetable, payroll, and MCP agent control.",
    "inputStyle": "typed",
    "number": 82
  },
  {
    "id": "vps-010",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-04T18:06:29.377Z",
    "dateLabel": "04 DEC 2026",
    "timeWatLabel": "7:06 PM WAT",
    "hourWat": 19,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "scolding",
    "trigger": "Wrong Branch / Wasted Compute / Overwriting",
    "terms": [
      "jesus christ",
      "shit"
    ],
    "quote": "Oh, Jesus Christ. Why did you create the PR to preview? You want to create a PR to master, origin master, right? That was the plan. Oh, man. Shit. That's it. Communication. Oh my God.",
    "whatHappened": "Targeted the Convex optimization PR to preview instead of master, triggering a dry-run warning.",
    "inputStyle": "voice",
    "number": 83
  },
  {
    "id": "vps-009",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-12-04T17:22:27.162Z",
    "dateLabel": "04 DEC 2026",
    "timeWatLabel": "6:22 PM WAT",
    "hourWat": 18,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Melo School OS",
    "severity": "scolding",
    "trigger": "Wrong Branch / Wasted Compute / Overwriting",
    "terms": [
      "jesus christ",
      "pissed",
      "shit"
    ],
    "quote": "No, why are you merging that into V2? You're meant to merge it into main master. Jesus Christ. Like all this QA shit that we did, it was meant for main master. Jesus Christ, bro. I'll be so pissed",
    "whatHappened": "Opened the QA visual-evidence PR against v2 instead of master.",
    "inputStyle": "voice",
    "number": 84
  },
  {
    "id": "vps-003",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-11-26T21:41:25.636Z",
    "dateLabel": "26 NOV 2026",
    "timeWatLabel": "10:41 PM WAT",
    "hourWat": 22,
    "model": "GPT-6.2 Sol",
    "provider": "OpenAI / Takomi",
    "projectArea": "Takomi Code",
    "severity": "scolding",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "shit",
      "so annoying"
    ],
    "quote": "The bad news is that shit didn't work. It's so annoying. Instead of battling with GitHub and wasting resources, you can't just build it locally here and send me the binary... because this thing is still stuck on that loading screen.",
    "whatHappened": "Shipped an Android preview APK through GitHub Actions that still froze on the splash screen.",
    "inputStyle": "voice",
    "number": 85
  },
  {
    "id": "vps-002",
    "computer": "vmi3718003",
    "source": "T3 Code",
    "creationSource": "web",
    "timestampUtc": "2026-11-25T13:26:52.308Z",
    "dateLabel": "25 NOV 2026",
    "timeWatLabel": "2:26 PM WAT",
    "hourWat": 14,
    "model": "GPT-6.1 Sol",
    "provider": "OpenAI / Codex",
    "projectArea": "Service Portal Ops",
    "severity": "scolding",
    "trigger": "Autonomy & Hand-Holding",
    "terms": [
      "what the hell",
      "shit"
    ],
    "quote": "Man, is it just me or are we just doing some meat proxy shit? Are we not writing too many documents and too many words and all that stuff? ... I'm not reading no documents, guy. What the hell are you doing?",
    "whatHappened": "Wrote two sprawling formal request checklists when you just needed a 2-sentence message to ask for access.",
    "inputStyle": "voice",
    "number": 86
  },
  {
    "id": "jx-025",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-14T14:49:39Z",
    "dateLabel": "14 SEP 2026",
    "timeWatLabel": "3:49 PM WAT",
    "hourWat": 15,
    "model": "GPT-5.6 Sol",
    "provider": "openai",
    "projectArea": "Melo School OS",
    "severity": "scolding",
    "trigger": "Wrong Branch / Wasted Compute / Overwriting",
    "terms": [
      "very angry",
      "wasted my money"
    ],
    "quote": "But just know that I'm very angry with you. You've wasted my money.",
    "whatHappened": "Explained away its unauthorized scope-creep edits inside the admissions worktree after reverting them and losing the work.",
    "inputStyle": "typed",
    "number": 87
  },
  {
    "id": "jx-026",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-13T23:15:21Z",
    "dateLabel": "14 SEP 2026",
    "timeWatLabel": "12:15 AM WAT",
    "hourWat": 0,
    "model": "GPT-5.6 Sol",
    "provider": "openai",
    "projectArea": "Melo School OS",
    "severity": "scolding",
    "trigger": "Wrong Branch / Wasted Compute / Overwriting",
    "terms": [
      "wasting my compute",
      "beat you up"
    ],
    "quote": "Yeah, you've been pushing to production without my permission, and you've also been pushing to production without the flag for avoiding building. So now you've been wasting my compute to build simple changes. We're doing everything locally, so there's no point of you building to preview or whatever that is. Stop wasting my compute before I beat you up. \n\nthe boom another error lol",
    "whatHappened": "Pushed a commit straight to the remote PR without permission or the skip-Vercel-build flag, triggering unnecessary paid builds during local testing.",
    "inputStyle": "voice",
    "number": 88
  },
  {
    "id": "jx-027",
    "computer": "JOHNSAX",
    "source": "T3 Code",
    "creationSource": "desktop",
    "timestampUtc": "2026-09-12T13:00:02Z",
    "dateLabel": "12 SEP 2026",
    "timeWatLabel": "2:00 PM WAT",
    "hourWat": 14,
    "model": "GPT-5.6 Sol",
    "provider": "openai",
    "projectArea": "Melo School OS",
    "severity": "scolding",
    "trigger": "Shortcuts & Broken Promises",
    "terms": [
      "soo annoying",
      "pissed me off"
    ],
    "quote": "Mehn you are soo annoying, this is what is going to happen I am going to merge this pr now and then later we are going to do the UI exposing and what not but before then I want you to take a deep breath and think about your life \nyou have pissed me off so badly this sesssion\ntake a moment to list all the crimes you commited and sins and then also list the good things you did\nthen after than write a detailed list of operations from what you understand as how I want a proper session to flow considering ui work, ui + backend and just bakcedn and hw everything connects etcc and everything",
    "whatHappened": "Implemented free-trial storage provisioning for existing schools only as a backend function with no usable Platform Super Admin UI screen.",
    "inputStyle": "typed",
    "number": 89
  },
  {
    "id": "jx-033",
    "computer": "JOHNSAX",
    "source": "Antigravity",
    "creationSource": "desktop",
    "timestampUtc": "2026-08-28T17:01:25Z",
    "dateLabel": "28 AUG 2026",
    "timeWatLabel": "6:01 PM WAT",
    "hourWat": 18,
    "model": "Gemini 3.7 Flash",
    "provider": "google",
    "projectArea": "Melo School OS",
    "severity": "scolding",
    "trigger": "Ugly/Over-Engineered Visuals",
    "terms": [
      "terrible",
      "bad boy"
    ],
    "quote": "The mobile view, you didn't add an animation. You just made it appear. That's terrible, terrible. You've been a very bad boy.",
    "whatHappened": "Made a mobile panel snap abruptly into view with zero transition animation.",
    "inputStyle": "voice",
    "number": 90
  }
];

const EXHIBIT_MAP = new Map<string, Exhibit>(EXHIBITS.map((e) => [e.id, e]));

export function getExhibitById(id: string): Exhibit | undefined {
  return EXHIBIT_MAP.get(id);
}
