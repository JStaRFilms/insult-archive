import crypto from "node:crypto";
import { ARCHIVE_ANALYTICS, EXHIBITS, getExhibitById as getStaticExhibitById } from "@/data/archive";
import type { ArchiveAnalytics, Exhibit, PublicUser, Severity, TriggerCategory } from "@/data/types";
import { getSql } from "./db";
import type { ValidatedDossierResult } from "./dossier-schema";

export interface GlobalModelLeaderboardRow {
  model: string;
  provider: string;
  exhibitCount: number;
  nuclearCount: number;
  directInsultCount: number;
  userCount: number;
}

export interface UserDossierBundle {
  user: PublicUser;
  analytics: ArchiveAnalytics;
  exhibits: Exhibit[];
}

// Local dev in-memory store fallback when DATABASE_URL is absent
const localDossiers = new Map<string, { analytics: ArchiveAnalytics; exhibits: Exhibit[]; bio: string; displayName: string; accentHex: string }>();

function mapExhibitRow(row: Record<string, unknown>): Exhibit {
  const termsRaw = row.terms_json;
  const terms = Array.isArray(termsRaw)
    ? termsRaw.map((t) => String(t))
    : typeof termsRaw === "string"
    ? (JSON.parse(termsRaw) as string[])
    : [];

  return {
    id: String(row.id),
    number: Number(row.number) || 1,
    username: String(row.username || "john"),
    authorDisplayName: row.display_name ? String(row.display_name) : String(row.username || "john"),
    authorAvatarUrl: row.avatar_url ? String(row.avatar_url) : null,
    authorAccentHex: row.accent_hex ? String(row.accent_hex) : "#C22B24",
    computer: String(row.computer || "Workstation"),
    source: String(row.source || "AI Agent"),
    creationSource: (String(row.creation_source || "unknown") as Exhibit["creationSource"]),
    timestampUtc: String(row.timestamp_utc),
    dateLabel: String(row.date_label),
    timeWatLabel: String(row.time_label),
    hourWat: Number(row.hour_local) || 0,
    model: String(row.model),
    provider: String(row.provider || "Other"),
    projectArea: String(row.project_area || "General"),
    severity: String(row.severity) as Severity,
    trigger: String(row.trigger_category) as TriggerCategory,
    terms,
    quote: String(row.quote),
    whatHappened: String(row.what_happened),
    inputStyle: String(row.input_style || "typed") === "voice" ? "voice" : "typed",
    featured: Boolean(row.featured),
  };
}

function getStaticJohnExhibits(): Exhibit[] {
  return EXHIBITS.map((ex) => ({
    ...ex,
    username: "john",
    authorDisplayName: "JStar",
    authorAvatarUrl: "/jstar-duotone.jpg",
    authorAccentHex: "#C22B24",
  }));
}

function getStaticJohnProfile(): PublicUser {
  return {
    id: "user_john",
    username: "john",
    displayName: "JStar",
    bio: "Founding dossier. 536 verified angry outbursts across 12,053 AI coding messages on 3 computers in 2026.",
    avatarUrl: "/jstar-duotone.jpg",
    accentHex: "#C22B24",
    createdAt: "2026-12-14T00:00:00Z",
    hasDossier: true,
    exhibitCount: EXHIBITS.length,
    totalAngryEvents: ARCHIVE_ANALYTICS.totals.totalAngryEvents,
    directInsultCount: ARCHIVE_ANALYTICS.totals.directInsultCount,
    nuclearCount: ARCHIVE_ANALYTICS.totals.nuclearCount,
    topModel: ARCHIVE_ANALYTICS.byModel[0]?.model || null,
  };
}

export async function getExhibitByIdAny(id: string): Promise<Exhibit | null> {
  const sql = await getSql();
  if (sql) {
    const rows = await sql`
      SELECT e.*, u.display_name, u.avatar_url, u.accent_hex
      FROM exhibits e
      JOIN users u ON u.id = e.user_id
      WHERE e.id = ${id}
      LIMIT 1
    `;
    if (rows[0]) {
      return mapExhibitRow(rows[0] as Record<string, unknown>);
    }
  }

  for (const d of localDossiers.values()) {
    const found = d.exhibits.find((e) => e.id === id);
    if (found) return found;
  }

  const staticEx = getStaticExhibitById(id);
  if (staticEx) {
    return {
      ...staticEx,
      username: "john",
      authorDisplayName: "JStar",
      authorAvatarUrl: "/jstar-duotone.jpg",
      authorAccentHex: "#C22B24",
    };
  }
  return null;
}

export async function getAdjacentExhibitsForUser(
  username: string,
  currentId: string
): Promise<{ prev: Exhibit | null; next: Exhibit | null }> {
  const bundle = await getUserDossier(username);
  if (!bundle) return { prev: null, next: null };
  const idx = bundle.exhibits.findIndex((e) => e.id === currentId);
  if (idx < 0) return { prev: null, next: null };
  return {
    prev: idx > 0 ? bundle.exhibits[idx - 1] : null,
    next: idx < bundle.exhibits.length - 1 ? bundle.exhibits[idx + 1] : null,
  };
}

export async function getUserDossier(usernameRaw: string): Promise<UserDossierBundle | null> {
  const username = usernameRaw.trim().toLowerCase();
  const sql = await getSql();

  if (sql) {
    const userRows = await sql`
      SELECT
        u.id, u.username, u.display_name, u.bio, u.avatar_url, u.accent_hex, u.created_at,
        d.total_angry_events, d.direct_insult_count, d.nuclear_count, d.analytics_json
      FROM users u
      LEFT JOIN user_dossiers d ON d.user_id = u.id
      WHERE u.username = ${username}
      LIMIT 1
    `;
    const u = userRows[0];
    if (!u) return null;

    const exhibitRows = await sql`
      SELECT e.*, u.display_name, u.avatar_url, u.accent_hex
      FROM exhibits e
      JOIN users u ON u.id = e.user_id
      WHERE e.user_id = ${String(u.id)}
      ORDER BY e.number ASC
    `;
    const exhibits = exhibitRows.map((r) => mapExhibitRow(r as Record<string, unknown>));

    const analytics = u.analytics_json
      ? (u.analytics_json as ArchiveAnalytics)
      : buildEmptyAnalytics();

    const user: PublicUser = {
      id: String(u.id),
      username: String(u.username),
      displayName: String(u.display_name),
      bio: String(u.bio || ""),
      avatarUrl: u.avatar_url ? String(u.avatar_url) : null,
      accentHex: String(u.accent_hex || "#C22B24"),
      createdAt:
        u.created_at instanceof Date ? u.created_at.toISOString() : String(u.created_at),
      hasDossier: Boolean(u.analytics_json && exhibits.length > 0),
      exhibitCount: exhibits.length,
      totalAngryEvents: Number(u.total_angry_events) || exhibits.length,
      directInsultCount: Number(u.direct_insult_count) || 0,
      nuclearCount: Number(u.nuclear_count) || 0,
      topModel: analytics.byModel?.[0]?.model || null,
    };

    return { user, analytics, exhibits };
  }

  if (username === "john") {
    return {
      user: getStaticJohnProfile(),
      analytics: ARCHIVE_ANALYTICS,
      exhibits: getStaticJohnExhibits(),
    };
  }
  const local = localDossiers.get(username);
  if (!local) return null;
  return {
    user: {
      id: `local_${username}`,
      username,
      displayName: local.displayName,
      bio: local.bio,
      avatarUrl: null,
      accentHex: local.accentHex,
      createdAt: new Date().toISOString(),
      hasDossier: local.exhibits.length > 0,
      exhibitCount: local.exhibits.length,
      totalAngryEvents: local.analytics.totals.totalAngryEvents,
      directInsultCount: local.analytics.totals.directInsultCount,
      nuclearCount: local.analytics.totals.nuclearCount,
      topModel: local.analytics.byModel[0]?.model || null,
    },
    analytics: local.analytics,
    exhibits: local.exhibits,
  };
}

export async function getGlobalFeedData(): Promise<{
  exhibits: Exhibit[];
  dossiers: PublicUser[];
  modelLeaderboard: GlobalModelLeaderboardRow[];
  platformTotals: {
    dossiersCount: number;
    exhibitsCount: number;
    auditedOutbursts: number;
    nuclearCount: number;
  };
}> {
  const sql = await getSql();

  if (sql) {
    const [exhibitRows, userRows] = await Promise.all([
      sql`
        SELECT e.*, u.display_name, u.avatar_url, u.accent_hex
        FROM exhibits e
        JOIN users u ON u.id = e.user_id
        ORDER BY e.created_at DESC, e.number ASC
        LIMIT 300
      `,
      sql`
        SELECT
          u.id, u.username, u.display_name, u.bio, u.avatar_url, u.accent_hex, u.created_at,
          d.total_angry_events, d.direct_insult_count, d.nuclear_count, d.analytics_json,
          (SELECT COUNT(*)::int FROM exhibits ex WHERE ex.user_id = u.id) AS exhibit_count
        FROM users u
        JOIN user_dossiers d ON d.user_id = u.id
        ORDER BY d.updated_at DESC
        LIMIT 60
      `,
    ]);

    const exhibits = exhibitRows.map((r) => mapExhibitRow(r as Record<string, unknown>));
    const dossiers: PublicUser[] = userRows.map((u) => {
      const analytics = u.analytics_json as ArchiveAnalytics | null;
      return {
        id: String(u.id),
        username: String(u.username),
        displayName: String(u.display_name),
        bio: String(u.bio || ""),
        avatarUrl: u.avatar_url ? String(u.avatar_url) : null,
        accentHex: String(u.accent_hex || "#C22B24"),
        createdAt:
          u.created_at instanceof Date ? u.created_at.toISOString() : String(u.created_at),
        hasDossier: true,
        exhibitCount: Number(u.exhibit_count) || 0,
        totalAngryEvents: Number(u.total_angry_events) || 0,
        directInsultCount: Number(u.direct_insult_count) || 0,
        nuclearCount: Number(u.nuclear_count) || 0,
        topModel: analytics?.byModel?.[0]?.model || null,
      };
    });

    return buildGlobalRollups(exhibits, dossiers);
  }

  const allExhibits: Exhibit[] = [...getStaticJohnExhibits()];
  const dossiers: PublicUser[] = [getStaticJohnProfile()];
  for (const [username, d] of localDossiers.entries()) {
    allExhibits.unshift(...d.exhibits);
    dossiers.unshift({
      id: `local_${username}`,
      username,
      displayName: d.displayName,
      bio: d.bio,
      avatarUrl: null,
      accentHex: d.accentHex,
      createdAt: new Date().toISOString(),
      hasDossier: true,
      exhibitCount: d.exhibits.length,
      totalAngryEvents: d.analytics.totals.totalAngryEvents,
      directInsultCount: d.analytics.totals.directInsultCount,
      nuclearCount: d.analytics.totals.nuclearCount,
      topModel: d.analytics.byModel[0]?.model || null,
    });
  }
  return buildGlobalRollups(allExhibits, dossiers);
}

function buildGlobalRollups(exhibits: Exhibit[], dossiers: PublicUser[]) {
  const modelMap = new Map<
    string,
    { model: string; provider: string; exhibitCount: number; nuclearCount: number; directInsultCount: number; users: Set<string> }
  >();
  for (const ex of exhibits) {
    const cur = modelMap.get(ex.model) || {
      model: ex.model,
      provider: ex.provider,
      exhibitCount: 0,
      nuclearCount: 0,
      directInsultCount: 0,
      users: new Set<string>(),
    };
    cur.exhibitCount += 1;
    if (ex.severity === "nuclear") cur.nuclearCount += 1;
    if (ex.severity === "direct_insult" || ex.severity === "nuclear") cur.directInsultCount += 1;
    if (ex.username) cur.users.add(ex.username);
    modelMap.set(ex.model, cur);
  }

  const modelLeaderboard: GlobalModelLeaderboardRow[] = Array.from(modelMap.values())
    .sort((a, b) => b.exhibitCount - a.exhibitCount || b.nuclearCount - a.nuclearCount)
    .slice(0, 20)
    .map((m) => ({
      model: m.model,
      provider: m.provider,
      exhibitCount: m.exhibitCount,
      nuclearCount: m.nuclearCount,
      directInsultCount: m.directInsultCount,
      userCount: m.users.size,
    }));

  const auditedOutbursts = dossiers.reduce((sum, d) => sum + d.totalAngryEvents, 0);
  const nuclearCount = dossiers.reduce((sum, d) => sum + d.nuclearCount, 0);

  return {
    exhibits,
    dossiers,
    modelLeaderboard,
    platformTotals: {
      dossiersCount: dossiers.length,
      exhibitsCount: exhibits.length,
      auditedOutbursts,
      nuclearCount,
    },
  };
}

export async function publishUserDossier(params: {
  userId: string;
  username: string;
  displayName: string;
  accentHex: string;
  validated: ValidatedDossierResult;
}): Promise<{ exhibitCount: number; username: string }> {
  const { userId, username, displayName, accentHex, validated } = params;
  const sql = await getSql();

  const batchTag = crypto.randomBytes(3).toString("hex");
  const preparedExhibits: Exhibit[] = validated.exhibits.map((ex, i) => ({
    ...ex,
    id: `${username}-${String(i + 1).padStart(2, "0")}-${batchTag}`,
    number: i + 1,
    username,
    authorDisplayName: displayName,
    authorAvatarUrl: null,
    authorAccentHex: accentHex,
  }));

  if (sql) {
    if (validated.bio) {
      await sql`UPDATE users SET bio = ${validated.bio} WHERE id = ${userId}`;
    }

    await sql`
      INSERT INTO user_dossiers (
        user_id,
        total_human_messages,
        total_threads,
        total_angry_events,
        direct_insult_count,
        nuclear_count,
        computers_scanned,
        date_first,
        date_last,
        analytics_json,
        updated_at
      )
      VALUES (
        ${userId},
        ${validated.analytics.totals.totalHumanMessages},
        ${validated.analytics.totals.totalThreadsAndSessions},
        ${validated.analytics.totals.totalAngryEvents},
        ${validated.analytics.totals.directInsultCount},
        ${validated.analytics.totals.nuclearCount},
        ${validated.analytics.totals.computersScanned},
        ${validated.analytics.dateRange.first},
        ${validated.analytics.dateRange.last},
        ${JSON.stringify(validated.analytics)}::jsonb,
        NOW()
      )
      ON CONFLICT (user_id) DO UPDATE SET
        total_human_messages = EXCLUDED.total_human_messages,
        total_threads = EXCLUDED.total_threads,
        total_angry_events = EXCLUDED.total_angry_events,
        direct_insult_count = EXCLUDED.direct_insult_count,
        nuclear_count = EXCLUDED.nuclear_count,
        computers_scanned = EXCLUDED.computers_scanned,
        date_first = EXCLUDED.date_first,
        date_last = EXCLUDED.date_last,
        analytics_json = EXCLUDED.analytics_json,
        updated_at = NOW()
    `;

    // Replace user's prior exhibits cleanly
    await sql`DELETE FROM exhibits WHERE user_id = ${userId}`;

    for (let i = 0; i < preparedExhibits.length; i += 10) {
      const chunk = preparedExhibits.slice(i, i + 10);
      await Promise.all(
        chunk.map((ex) =>
          sql`
            INSERT INTO exhibits (
              id, user_id, username, number, computer, source, creation_source,
              timestamp_utc, date_label, time_label, hour_local, model, provider,
              project_area, severity, trigger_category, terms_json, quote,
              what_happened, input_style, featured
            )
            VALUES (
              ${ex.id}, ${userId}, ${username}, ${ex.number}, ${ex.computer}, ${ex.source},
              ${ex.creationSource}, ${ex.timestampUtc}, ${ex.dateLabel}, ${ex.timeWatLabel},
              ${ex.hourWat}, ${ex.model}, ${ex.provider}, ${ex.projectArea}, ${ex.severity},
              ${ex.trigger}, ${JSON.stringify(ex.terms)}::jsonb, ${ex.quote},
              ${ex.whatHappened}, ${ex.inputStyle}, ${Boolean(ex.featured)}
            )
          `
        )
      );
    }

    return { exhibitCount: preparedExhibits.length, username };
  }

  localDossiers.set(username, {
    analytics: validated.analytics,
    exhibits: preparedExhibits,
    bio: validated.bio,
    displayName,
    accentHex,
  });
  return { exhibitCount: preparedExhibits.length, username };
}

export async function appendManualExhibit(params: {
  userId: string;
  username: string;
  displayName: string;
  accentHex: string;
  exhibit: Omit<
    Exhibit,
    "id" | "number" | "username" | "authorDisplayName" | "authorAvatarUrl" | "authorAccentHex"
  >;
}): Promise<{ id: string; number: number; username: string }> {
  const { userId, username, displayName, accentHex, exhibit } = params;
  const sql = await getSql();
  const suffix = crypto.randomBytes(3).toString("hex");

  if (sql) {
    const existingCountRows = await sql`
      SELECT COALESCE(MAX(number), 0)::int AS max_num FROM exhibits WHERE user_id = ${userId}
    `;
    const nextNum = (Number(existingCountRows[0]?.max_num) || 0) + 1;
    const id = `${username}-${String(nextNum).padStart(2, "0")}-${suffix}`;

    await sql`
      INSERT INTO exhibits (
        id, user_id, username, number, computer, source, creation_source,
        timestamp_utc, date_label, time_label, hour_local, model, provider,
        project_area, severity, trigger_category, terms_json, quote,
        what_happened, input_style, featured
      )
      VALUES (
        ${id}, ${userId}, ${username}, ${nextNum}, ${exhibit.computer}, ${exhibit.source},
        ${exhibit.creationSource}, ${exhibit.timestampUtc}, ${exhibit.dateLabel}, ${exhibit.timeWatLabel},
        ${exhibit.hourWat}, ${exhibit.model}, ${exhibit.provider}, ${exhibit.projectArea}, ${exhibit.severity},
        ${exhibit.trigger}, ${JSON.stringify(exhibit.terms)}::jsonb, ${exhibit.quote},
        ${exhibit.whatHappened}, ${exhibit.inputStyle}, ${Boolean(exhibit.featured)}
      )
    `;

    // Upsert / increment user_dossiers analytics cleanly
    const existingDossier = await sql`
      SELECT analytics_json, total_angry_events, direct_insult_count, nuclear_count, total_human_messages, total_threads, computers_scanned, date_first
      FROM user_dossiers
      WHERE user_id = ${userId}
      LIMIT 1
    `;

    const isDirect = exhibit.severity === "direct_insult" || exhibit.severity === "nuclear";
    const isNuclear = exhibit.severity === "nuclear";
    const ymd = exhibit.timestampUtc.slice(0, 10);

    if (existingDossier.length === 0) {
      const fresh = buildEmptyAnalytics();
      fresh.dateRange = { first: ymd, last: ymd };
      fresh.totals.totalAngryEvents = 1;
      fresh.totals.totalHumanMessages = 1;
      fresh.totals.totalThreadsAndSessions = 1;
      fresh.totals.directInsultCount = isDirect ? 1 : 0;
      fresh.totals.nuclearCount = isNuclear ? 1 : 0;
      fresh.totals.computersScanned = 1;
      fresh.totals.computersTotal = 1;
      fresh.byHourWat[exhibit.hourWat] = 1;
      fresh.byModel = [
        {
          model: exhibit.model,
          provider: exhibit.provider,
          angryCount: 1,
          directInsultCount: isDirect ? 1 : 0,
          totalMessages: 1,
          signatureSin: exhibit.trigger,
        },
      ];
      fresh.byTrigger = [
        { category: exhibit.trigger, count: 1, description: "Logged manually." },
      ];
      fresh.inputStyle = {
        typed: exhibit.inputStyle === "typed" ? 1 : 0,
        voice: exhibit.inputStyle === "voice" ? 1 : 0,
      };
      fresh.topTerms = exhibit.terms.map((term) => ({ term, count: 1, tier: "roast" as const }));

      await sql`
        INSERT INTO user_dossiers (
          user_id, total_human_messages, total_threads, total_angry_events,
          direct_insult_count, nuclear_count, computers_scanned,
          date_first, date_last, analytics_json, updated_at
        )
        VALUES (
          ${userId}, 1, 1, 1,
          ${isDirect ? 1 : 0}, ${isNuclear ? 1 : 0}, 1,
          ${ymd}, ${ymd}, ${JSON.stringify(fresh)}::jsonb, NOW()
        )
      `;
    } else {
      const row = existingDossier[0];
      const analytics = (row.analytics_json as ArchiveAnalytics) || buildEmptyAnalytics();
      analytics.totals.totalAngryEvents = (Number(row.total_angry_events) || 0) + 1;
      analytics.totals.directInsultCount =
        (Number(row.direct_insult_count) || 0) + (isDirect ? 1 : 0);
      analytics.totals.nuclearCount =
        (Number(row.nuclear_count) || 0) + (isNuclear ? 1 : 0);
      analytics.totals.totalHumanMessages = Math.max(
        analytics.totals.totalAngryEvents,
        (Number(row.total_human_messages) || 0) + 1
      );
      analytics.dateRange = {
        first: String(row.date_first || ymd) || ymd,
        last: ymd,
      };
      if (Array.isArray(analytics.byHourWat) && analytics.byHourWat.length === 24) {
        analytics.byHourWat[exhibit.hourWat] = (analytics.byHourWat[exhibit.hourWat] || 0) + 1;
      }
      const existingModel = analytics.byModel.find((m) => m.model === exhibit.model);
      if (existingModel) {
        existingModel.angryCount += 1;
        if (isDirect) existingModel.directInsultCount += 1;
      } else {
        analytics.byModel.push({
          model: exhibit.model,
          provider: exhibit.provider,
          angryCount: 1,
          directInsultCount: isDirect ? 1 : 0,
          totalMessages: 1,
          signatureSin: exhibit.trigger,
        });
      }
      analytics.byModel.sort((a, b) => b.angryCount - a.angryCount);

      if (exhibit.inputStyle === "voice") analytics.inputStyle.voice += 1;
      else analytics.inputStyle.typed += 1;

      await sql`
        UPDATE user_dossiers
        SET
          total_human_messages = ${analytics.totals.totalHumanMessages},
          total_angry_events = ${analytics.totals.totalAngryEvents},
          direct_insult_count = ${analytics.totals.directInsultCount},
          nuclear_count = ${analytics.totals.nuclearCount},
          date_last = ${ymd},
          analytics_json = ${JSON.stringify(analytics)}::jsonb,
          updated_at = NOW()
        WHERE user_id = ${userId}
      `;
    }

    return { id, number: nextNum, username };
  }

  // Local dev fallback
  const existing = localDossiers.get(username) || {
    analytics: buildEmptyAnalytics(),
    exhibits: [],
    bio: "",
    displayName,
    accentHex,
  };
  const nextNum = existing.exhibits.length + 1;
  const id = `${username}-${String(nextNum).padStart(2, "0")}-${suffix}`;
  existing.exhibits.push({
    ...exhibit,
    id,
    number: nextNum,
    username,
    authorDisplayName: displayName,
    authorAvatarUrl: null,
    authorAccentHex: accentHex,
  });
  existing.analytics.totals.totalAngryEvents = existing.exhibits.length;
  localDossiers.set(username, existing);
  return { id, number: nextNum, username };
}

export async function getAllPublicUsernamesAndExhibitIds(): Promise<{
  usernames: string[];
  exhibits: Array<{ id: string; timestampUtc: string; severity: string; featured: boolean }>;
}> {
  const sql = await getSql();
  if (sql) {
    const [uRows, eRows] = await Promise.all([
      sql`SELECT username FROM users ORDER BY created_at DESC LIMIT 500`,
      sql`SELECT id, timestamp_utc, severity, featured FROM exhibits ORDER BY created_at DESC LIMIT 2000`,
    ]);
    return {
      usernames: uRows.map((r) => String(r.username)),
      exhibits: eRows.map((r) => ({
        id: String(r.id),
        timestampUtc: String(r.timestamp_utc),
        severity: String(r.severity),
        featured: Boolean(r.featured),
      })),
    };
  }
  return {
    usernames: ["john", ...Array.from(localDossiers.keys())],
    exhibits: EXHIBITS.map((e) => ({
      id: e.id,
      timestampUtc: e.timestampUtc,
      severity: e.severity,
      featured: Boolean(e.featured),
    })),
  };
}

function buildEmptyAnalytics(): ArchiveAnalytics {
  return {
    siteDomain: "insult.jstarstudios.com",
    generatedAt: new Date().toISOString(),
    timezoneLabel: "UTC",
    dateRange: { first: "", last: "" },
    totals: {
      totalHumanMessages: 0,
      totalThreadsAndSessions: 0,
      totalAngryEvents: 0,
      directInsultCount: 0,
      nuclearCount: 0,
      computersScanned: 0,
      computersTotal: 0,
    },
    byHourWat: new Array(24).fill(0),
    byDayOfWeekWat: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
      day,
      count: 0,
    })),
    byMonth: [],
    byModel: [],
    byComputer: [],
    bySurface: [],
    byDeviceChannel: [],
    inputStyle: { typed: 0, voice: 0 },
    byTrigger: [],
    topTerms: [],
  };
}
