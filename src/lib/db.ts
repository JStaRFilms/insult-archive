import { neon } from "@neondatabase/serverless";
import { ARCHIVE_ANALYTICS, EXHIBITS } from "@/data/archive";
import { POLITE_EXHIBITS } from "@/data/polite-archive";

export function getPostgresUrl(): string | null {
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

let schemaReadyPromise: Promise<void> | null = null;

export async function getSql() {
  const url = getPostgresUrl();
  if (!url) return null;
  const sql = neon(url);

  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      // 1. Existing social tables + additive account columns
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
        ALTER TABLE exhibit_comments
        ADD COLUMN IF NOT EXISTS user_id TEXT
      `;
      await sql`
        ALTER TABLE exhibit_comments
        ADD COLUMN IF NOT EXISTS username TEXT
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

      // 2. Users & Sessions
      await sql`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          username TEXT UNIQUE NOT NULL,
          display_name TEXT NOT NULL,
          bio TEXT NOT NULL DEFAULT '',
          avatar_url TEXT,
          avatar_data TEXT,
          accent_hex TEXT NOT NULL DEFAULT '#C22B24',
          password_hash TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        ALTER TABLE users
        ADD COLUMN IF NOT EXISTS avatar_data TEXT
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS sessions (
          token_hash TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions (user_id)
      `;

      // 3. Multi-user dossiers & exhibits
      await sql`
        CREATE TABLE IF NOT EXISTS user_dossiers (
          user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          total_human_messages INT NOT NULL DEFAULT 0,
          total_threads INT NOT NULL DEFAULT 0,
          total_angry_events INT NOT NULL DEFAULT 0,
          direct_insult_count INT NOT NULL DEFAULT 0,
          nuclear_count INT NOT NULL DEFAULT 0,
          computers_scanned INT NOT NULL DEFAULT 1,
          date_first TEXT NOT NULL DEFAULT '',
          date_last TEXT NOT NULL DEFAULT '',
          analytics_json JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS exhibits (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          username TEXT NOT NULL,
          number INT NOT NULL,
          computer TEXT NOT NULL,
          source TEXT NOT NULL,
          creation_source TEXT NOT NULL DEFAULT 'unknown',
          timestamp_utc TEXT NOT NULL,
          date_label TEXT NOT NULL,
          time_label TEXT NOT NULL,
          hour_local INT NOT NULL DEFAULT 12,
          model TEXT NOT NULL,
          provider TEXT NOT NULL DEFAULT 'Other',
          project_area TEXT NOT NULL DEFAULT 'General',
          severity TEXT NOT NULL,
          trigger_category TEXT NOT NULL,
          terms_json JSONB NOT NULL DEFAULT '[]'::jsonb,
          quote TEXT NOT NULL,
          what_happened TEXT NOT NULL,
          input_style TEXT NOT NULL DEFAULT 'typed',
          featured BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        ALTER TABLE exhibits ADD COLUMN IF NOT EXISTS polarity TEXT NOT NULL DEFAULT 'rage'
      `;
      await sql`
        ALTER TABLE exhibits ADD COLUMN IF NOT EXISTS archived BOOLEAN NOT NULL DEFAULT FALSE
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_exhibits_polarity_archived
        ON exhibits (polarity, archived, created_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_exhibits_username_number
        ON exhibits (username, number ASC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_exhibits_created_at
        ON exhibits (created_at DESC)
      `;

      // 4. Rate limits
      await sql`
        CREATE TABLE IF NOT EXISTS rate_limits (
          bucket_key TEXT PRIMARY KEY,
          count INT NOT NULL,
          window_start TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      // 5. Seed the founding user and both collections.
      await sql`
        INSERT INTO users (id, username, display_name, bio, avatar_url, accent_hex, password_hash)
        VALUES (
          'user_john',
          'john',
          'JStar',
          'Founding dossier. 536 verified angry outbursts across 12,053 AI coding messages on 3 computers in 2026.',
          '/jstar-duotone.jpg',
          '#C22B24',
          NULL
        )
        ON CONFLICT (username) DO NOTHING
      `;

      const seedJohnHash = process.env.SEED_JOHN_PASSWORD_HASH?.trim();
      if (seedJohnHash && seedJohnHash.startsWith("scrypt:")) {
        await sql`
          UPDATE users
          SET password_hash = ${seedJohnHash}
          WHERE username = 'john' AND password_hash IS NULL
        `;
      }

      const existingDossier = await sql`
        SELECT user_id FROM user_dossiers WHERE user_id = 'user_john' LIMIT 1
      `;
      if (existingDossier.length === 0) {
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
            analytics_json
          )
          VALUES (
            'user_john',
            ${ARCHIVE_ANALYTICS.totals.totalHumanMessages},
            ${ARCHIVE_ANALYTICS.totals.totalThreadsAndSessions},
            ${ARCHIVE_ANALYTICS.totals.totalAngryEvents},
            ${ARCHIVE_ANALYTICS.totals.directInsultCount},
            ${ARCHIVE_ANALYTICS.totals.nuclearCount},
            ${ARCHIVE_ANALYTICS.totals.computersScanned},
            ${ARCHIVE_ANALYTICS.dateRange.first},
            ${ARCHIVE_ANALYTICS.dateRange.last},
            ${JSON.stringify(ARCHIVE_ANALYTICS)}::jsonb
          )
          ON CONFLICT (user_id) DO NOTHING
        `;
      }

      const johnExhibitCount = await sql`
        SELECT COUNT(*)::int AS cnt FROM exhibits WHERE user_id = 'user_john'
      `;
      const johnPoliteCount = await sql`
        SELECT COUNT(*)::int AS cnt FROM exhibits WHERE user_id = 'user_john' AND polarity = 'polite'
      `;
      const pendingExhibits = [
        ...(Number(johnExhibitCount[0]?.cnt) === 0 ? EXHIBITS : []),
        ...(Number(johnPoliteCount[0]?.cnt) === 0 ? POLITE_EXHIBITS : []),
      ];
      if (pendingExhibits.length) {
        await sql.transaction(pendingExhibits.map((ex) => sql`
          INSERT INTO exhibits (
            id, user_id, username, number, computer, source, creation_source,
            timestamp_utc, date_label, time_label, hour_local, model, provider,
            project_area, severity, trigger_category, terms_json, quote,
            what_happened, input_style, featured, polarity
          )
          VALUES (
            ${ex.id}, 'user_john', 'john', ${ex.number}, ${ex.computer}, ${ex.source},
            ${ex.creationSource}, ${ex.timestampUtc}, ${ex.dateLabel}, ${ex.timeWatLabel},
            ${ex.hourWat}, ${ex.model}, ${ex.provider}, ${ex.projectArea}, ${ex.severity},
            ${ex.trigger}, ${JSON.stringify(ex.terms)}::jsonb, ${ex.quote},
            ${ex.whatHappened}, ${ex.inputStyle}, ${Boolean(ex.featured)}, ${ex.polarity || "rage"}
          )
          ON CONFLICT (id) DO NOTHING
        `));
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }

  await schemaReadyPromise;
  return sql;
}
