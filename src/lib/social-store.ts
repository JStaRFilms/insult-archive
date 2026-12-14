import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { deriveDeviceTag } from "./device-tag";

export type ReactionKey = "deserved" | "cooked" | "models_fault" | "too_harsh";

export const REACTION_KEYS: ReactionKey[] = ["deserved", "cooked", "models_fault", "too_harsh"];

export interface CommentRecord {
  id: string;
  exhibitId: string;
  tagCode: string;
  handle: string;
  accentHex: string;
  body: string;
  createdAt: string;
  upvotes: number;
  upvoterHashes?: string[];
}

export interface ExhibitSocialState {
  reactions: Record<ReactionKey, number>;
  myReactions: ReactionKey[];
  comments: Array<Omit<CommentRecord, "upvoterHashes"> & { upvotedByMe: boolean }>;
}

export interface ExhibitSocialSummary {
  reactions: Record<ReactionKey, number>;
  commentCount: number;
}

interface RawStore {
  comments: Record<string, CommentRecord[]>;
  reactions: Record<string, Record<ReactionKey, string[]>>;
}

const EMPTY_STORE: RawStore = { comments: {}, reactions: {} };
const DATA_FILE = path.join(process.cwd(), ".data", "social-store.json");

let memoryStore: RawStore | null = null;
let schemaReadyPromise: Promise<void> | null = null;

function hashDeviceId(deviceId: string): string {
  return crypto.createHash("sha256").update(`insult-archive:${deviceId}`).digest("hex").slice(0, 16);
}

function getPostgresUrl(): string | null {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL ||
    null
  );
}

export function getPersistenceMode(): "neon-postgres" | "local-file" | "memory" {
  if (getPostgresUrl()) return "neon-postgres";
  if (process.env.VERCEL) return "memory";
  return "local-file";
}

async function getSql() {
  const url = getPostgresUrl();
  if (!url) return null;
  const sql = neon(url);

  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS exhibit_comments (
          id TEXT PRIMARY KEY,
          exhibit_id TEXT NOT NULL,
          tag_code TEXT NOT NULL,
          handle TEXT NOT NULL,
          accent_hex TEXT NOT NULL,
          body TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_exhibit_comments_exhibit_created
        ON exhibit_comments (exhibit_id, created_at DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS exhibit_reactions (
          exhibit_id TEXT NOT NULL,
          reaction TEXT NOT NULL,
          device_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (exhibit_id, reaction, device_hash)
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS comment_upvotes (
          comment_id TEXT NOT NULL REFERENCES exhibit_comments(id) ON DELETE CASCADE,
          device_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (comment_id, device_hash)
        )
      `;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }

  await schemaReadyPromise;
  return sql;
}

async function readLocalStore(): Promise<RawStore> {
  if (memoryStore) return memoryStore;
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as RawStore;
    memoryStore = {
      comments: parsed.comments || {},
      reactions: parsed.reactions || {},
    };
    return memoryStore;
  } catch {
    memoryStore = structuredClone(EMPTY_STORE);
    return memoryStore;
  }
}

async function writeLocalStore(store: RawStore): Promise<void> {
  memoryStore = store;
  if (process.env.VERCEL) return;
  try {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // keep in memory
  }
}

function emptyReactions(): Record<ReactionKey, number> {
  return { deserved: 0, cooked: 0, models_fault: 0, too_harsh: 0 };
}

export async function getAllSummaries(deviceId?: string | null): Promise<{
  mode: "neon-postgres" | "local-file" | "memory";
  summaries: Record<string, ExhibitSocialSummary>;
  myReactionsByExhibit: Record<string, ReactionKey[]>;
  totalComments: number;
  totalVotes: number;
}> {
  const devHash = deviceId ? hashDeviceId(deviceId) : null;
  const sql = await getSql();
  if (sql) {
    const [commentRows, reactionRows, myRows] = await Promise.all([
      sql`SELECT exhibit_id, COUNT(*)::int AS cnt FROM exhibit_comments GROUP BY exhibit_id`,
      sql`SELECT exhibit_id, reaction, COUNT(*)::int AS cnt FROM exhibit_reactions GROUP BY exhibit_id, reaction`,
      devHash
        ? sql`SELECT exhibit_id, reaction FROM exhibit_reactions WHERE device_hash = ${devHash}`
        : Promise.resolve([]),
    ]);

    const summaries: Record<string, ExhibitSocialSummary> = {};
    const myReactionsByExhibit: Record<string, ReactionKey[]> = {};
    let totalComments = 0;
    let totalVotes = 0;

    for (const row of commentRows) {
      const id = String(row.exhibit_id);
      const cnt = Number(row.cnt) || 0;
      totalComments += cnt;
      summaries[id] = summaries[id] || { reactions: emptyReactions(), commentCount: 0 };
      summaries[id].commentCount = cnt;
    }

    for (const row of reactionRows) {
      const id = String(row.exhibit_id);
      const key = String(row.reaction) as ReactionKey;
      const cnt = Number(row.cnt) || 0;
      if (!REACTION_KEYS.includes(key)) continue;
      totalVotes += cnt;
      summaries[id] = summaries[id] || { reactions: emptyReactions(), commentCount: 0 };
      summaries[id].reactions[key] = cnt;
    }

    for (const row of myRows) {
      const id = String(row.exhibit_id);
      const key = String(row.reaction) as ReactionKey;
      if (!REACTION_KEYS.includes(key)) continue;
      myReactionsByExhibit[id] = myReactionsByExhibit[id] || [];
      myReactionsByExhibit[id].push(key);
    }

    return { mode: "neon-postgres", summaries, myReactionsByExhibit, totalComments, totalVotes };
  }

  const store = await readLocalStore();
  const summaries: Record<string, ExhibitSocialSummary> = {};
  const myReactionsByExhibit: Record<string, ReactionKey[]> = {};
  let totalComments = 0;
  let totalVotes = 0;

  const ids = new Set([...Object.keys(store.comments), ...Object.keys(store.reactions)]);
  for (const id of ids) {
    const cList = store.comments[id] || [];
    const rObj = store.reactions[id] || ({} as Record<ReactionKey, string[]>);
    const counts = emptyReactions();
    for (const k of REACTION_KEYS) {
      const arr = Array.isArray(rObj[k]) ? rObj[k] : [];
      const len = arr.length;
      counts[k] = len;
      totalVotes += len;
      if (devHash && arr.includes(devHash)) {
        myReactionsByExhibit[id] = myReactionsByExhibit[id] || [];
        myReactionsByExhibit[id].push(k);
      }
    }
    totalComments += cList.length;
    summaries[id] = { reactions: counts, commentCount: cList.length };
  }

  return { mode: getPersistenceMode(), summaries, myReactionsByExhibit, totalComments, totalVotes };
}

export async function getExhibitSocial(
  exhibitId: string,
  deviceId?: string | null
): Promise<ExhibitSocialState & { mode: "neon-postgres" | "local-file" | "memory" }> {
  const devHash = deviceId ? hashDeviceId(deviceId) : null;
  const sql = await getSql();

  if (sql) {
    const [reactionRows, myReactionRows, commentRows] = await Promise.all([
      sql`
        SELECT reaction, COUNT(*)::int AS cnt
        FROM exhibit_reactions
        WHERE exhibit_id = ${exhibitId}
        GROUP BY reaction
      `,
      devHash
        ? sql`
            SELECT reaction FROM exhibit_reactions
            WHERE exhibit_id = ${exhibitId} AND device_hash = ${devHash}
          `
        : Promise.resolve([]),
      sql`
        SELECT
          c.id,
          c.exhibit_id,
          c.tag_code,
          c.handle,
          c.accent_hex,
          c.body,
          c.created_at,
          COUNT(u.device_hash)::int AS upvotes,
          COALESCE(BOOL_OR(u.device_hash = ${devHash || ""}), false) AS upvoted_by_me
        FROM exhibit_comments c
        LEFT JOIN comment_upvotes u ON u.comment_id = c.id
        WHERE c.exhibit_id = ${exhibitId}
        GROUP BY c.id
        ORDER BY upvotes DESC, c.created_at DESC
        LIMIT 200
      `,
    ]);

    const reactions = emptyReactions();
    for (const r of reactionRows) {
      const k = String(r.reaction) as ReactionKey;
      if (REACTION_KEYS.includes(k)) reactions[k] = Number(r.cnt) || 0;
    }
    const myReactions = myReactionRows
      .map((r) => String(r.reaction) as ReactionKey)
      .filter((k) => REACTION_KEYS.includes(k));

    const comments = commentRows.map((c) => ({
      id: String(c.id),
      exhibitId: String(c.exhibit_id),
      tagCode: String(c.tag_code),
      handle: String(c.handle),
      accentHex: String(c.accent_hex),
      body: String(c.body),
      createdAt:
        c.created_at instanceof Date ? c.created_at.toISOString() : String(c.created_at),
      upvotes: Number(c.upvotes) || 0,
      upvotedByMe: Boolean(devHash && c.upvoted_by_me),
    }));

    return { mode: "neon-postgres", reactions, myReactions, comments };
  }

  const store = await readLocalStore();
  const rObj = store.reactions[exhibitId] || ({} as Record<ReactionKey, string[]>);
  const reactions = emptyReactions();
  const myReactions: ReactionKey[] = [];

  for (const k of REACTION_KEYS) {
    const arr = Array.isArray(rObj[k]) ? rObj[k] : [];
    reactions[k] = arr.length;
    if (devHash && arr.includes(devHash)) myReactions.push(k);
  }

  const rawComments = store.comments[exhibitId] || [];
  const comments = [...rawComments]
    .sort((a, b) => b.upvotes - a.upvotes || b.createdAt.localeCompare(a.createdAt))
    .map((c) => ({
      id: c.id,
      exhibitId: c.exhibitId,
      tagCode: c.tagCode,
      handle: c.handle,
      accentHex: c.accentHex,
      body: c.body,
      createdAt: c.createdAt,
      upvotes: c.upvotes,
      upvotedByMe: Boolean(devHash && c.upvoterHashes?.includes(devHash)),
    }));

  return { mode: getPersistenceMode(), reactions, myReactions, comments };
}

export async function addComment(params: {
  exhibitId: string;
  deviceId: string;
  body: string;
}): Promise<ExhibitSocialState & { mode: "neon-postgres" | "local-file" | "memory" }> {
  const cleanBody = params.body.replace(/\s+/g, " ").trim().slice(0, 500);
  if (cleanBody.length < 2) {
    throw new Error("Comment is too short.");
  }
  const identity = deriveDeviceTag(params.deviceId);
  const id = crypto.randomUUID().slice(0, 12);
  const sql = await getSql();

  if (sql) {
    await sql`
      INSERT INTO exhibit_comments (id, exhibit_id, tag_code, handle, accent_hex, body)
      VALUES (${id}, ${params.exhibitId}, ${identity.tagCode}, ${identity.handle}, ${identity.accentHex}, ${cleanBody})
    `;
    return getExhibitSocial(params.exhibitId, params.deviceId);
  }

  const store = await readLocalStore();
  const list = store.comments[params.exhibitId] || [];
  const rec: CommentRecord = {
    id,
    exhibitId: params.exhibitId,
    tagCode: identity.tagCode,
    handle: identity.handle,
    accentHex: identity.accentHex,
    body: cleanBody,
    createdAt: new Date().toISOString(),
    upvotes: 0,
    upvoterHashes: [],
  };
  store.comments[params.exhibitId] = [rec, ...list].slice(0, 200);
  await writeLocalStore(store);
  return getExhibitSocial(params.exhibitId, params.deviceId);
}

export async function toggleReaction(params: {
  exhibitId: string;
  deviceId: string;
  reaction: ReactionKey;
}): Promise<ExhibitSocialState & { mode: "neon-postgres" | "local-file" | "memory" }> {
  const devHash = hashDeviceId(params.deviceId);
  const sql = await getSql();

  if (sql) {
    const existing = await sql`
      SELECT 1 FROM exhibit_reactions
      WHERE exhibit_id = ${params.exhibitId}
        AND reaction = ${params.reaction}
        AND device_hash = ${devHash}
      LIMIT 1
    `;
    // Enforce single active verdict per device per exhibit:
    // clear any prior vote(s) from this device on this exhibit first.
    await sql`
      DELETE FROM exhibit_reactions
      WHERE exhibit_id = ${params.exhibitId}
        AND device_hash = ${devHash}
    `;
    if (existing.length === 0) {
      await sql`
        INSERT INTO exhibit_reactions (exhibit_id, reaction, device_hash)
        VALUES (${params.exhibitId}, ${params.reaction}, ${devHash})
        ON CONFLICT DO NOTHING
      `;
    }
    return getExhibitSocial(params.exhibitId, params.deviceId);
  }

  const store = await readLocalStore();
  if (!store.reactions[params.exhibitId]) {
    store.reactions[params.exhibitId] = {
      deserved: [],
      cooked: [],
      models_fault: [],
      too_harsh: [],
    };
  }
  const currentArr = store.reactions[params.exhibitId][params.reaction] || [];
  const wasSelected = currentArr.includes(devHash);
  // Remove device vote from all verdicts on this exhibit (mutual exclusion)
  for (const k of REACTION_KEYS) {
    const arr = store.reactions[params.exhibitId][k] || [];
    store.reactions[params.exhibitId][k] = arr.filter((h) => h !== devHash);
  }
  if (!wasSelected) {
    store.reactions[params.exhibitId][params.reaction].push(devHash);
  }
  await writeLocalStore(store);
  return getExhibitSocial(params.exhibitId, params.deviceId);
}

export async function toggleCommentUpvote(params: {
  exhibitId: string;
  commentId: string;
  deviceId: string;
}): Promise<ExhibitSocialState & { mode: "neon-postgres" | "local-file" | "memory" }> {
  const devHash = hashDeviceId(params.deviceId);
  const sql = await getSql();

  if (sql) {
    const existing = await sql`
      SELECT 1 FROM comment_upvotes
      WHERE comment_id = ${params.commentId} AND device_hash = ${devHash}
      LIMIT 1
    `;
    if (existing.length > 0) {
      await sql`
        DELETE FROM comment_upvotes
        WHERE comment_id = ${params.commentId} AND device_hash = ${devHash}
      `;
    } else {
      await sql`
        INSERT INTO comment_upvotes (comment_id, device_hash)
        VALUES (${params.commentId}, ${devHash})
        ON CONFLICT DO NOTHING
      `;
    }
    return getExhibitSocial(params.exhibitId, params.deviceId);
  }

  const store = await readLocalStore();
  const list = store.comments[params.exhibitId] || [];
  const target = list.find((c) => c.id === params.commentId);
  if (target) {
    target.upvoterHashes = target.upvoterHashes || [];
    const idx = target.upvoterHashes.indexOf(devHash);
    if (idx >= 0) target.upvoterHashes.splice(idx, 1);
    else target.upvoterHashes.push(devHash);
    target.upvotes = target.upvoterHashes.length;
    await writeLocalStore(store);
  }
  return getExhibitSocial(params.exhibitId, params.deviceId);
}
