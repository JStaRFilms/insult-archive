import { getSql } from "./db";

const memoryBuckets = new Map<string, { count: number; windowStartMs: number }>();

export async function checkRateLimit(params: {
  key: string;
  maxRequests: number;
  windowSeconds: number;
}): Promise<{ allowed: boolean; remaining: number; retryAfterSeconds: number }> {
  const { key, maxRequests, windowSeconds } = params;
  const nowMs = Date.now();
  const windowMs = windowSeconds * 1000;

  try {
    const sql = await getSql();
    if (sql) {
      const rows = await sql`
        INSERT INTO rate_limits (bucket_key, count, window_start)
        VALUES (${key}, 1, NOW())
        ON CONFLICT (bucket_key) DO UPDATE
        SET
          count = CASE
            WHEN EXTRACT(EPOCH FROM (NOW() - rate_limits.window_start)) >= ${windowSeconds}
              THEN 1
            ELSE rate_limits.count + 1
          END,
          window_start = CASE
            WHEN EXTRACT(EPOCH FROM (NOW() - rate_limits.window_start)) >= ${windowSeconds}
              THEN NOW()
            ELSE rate_limits.window_start
          END
        RETURNING count, EXTRACT(EPOCH FROM (NOW() - window_start))::int AS elapsed
      `;
      const count = Number(rows[0]?.count) || 1;
      const elapsed = Math.max(0, Number(rows[0]?.elapsed) || 0);
      const allowed = count <= maxRequests;
      return {
        allowed,
        remaining: Math.max(0, maxRequests - count),
        retryAfterSeconds: allowed ? 0 : Math.max(1, windowSeconds - elapsed),
      };
    }
  } catch {
    // Fall back to memory bucket if DB check fails transiently
  }

  const existing = memoryBuckets.get(key);
  if (!existing || nowMs - existing.windowStartMs >= windowMs) {
    memoryBuckets.set(key, { count: 1, windowStartMs: nowMs });
    return { allowed: true, remaining: Math.max(0, maxRequests - 1), retryAfterSeconds: 0 };
  }
  existing.count += 1;
  const allowed = existing.count <= maxRequests;
  const elapsedSec = Math.floor((nowMs - existing.windowStartMs) / 1000);
  return {
    allowed,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSeconds: allowed ? 0 : Math.max(1, windowSeconds - elapsedSec),
  };
}

/**
 * Weighted daily/windowed budget limiter (e.g. max 200 exhibits uploaded per 24h).
 * Only consumes budget when the request fits within maxBudget.
 */
export async function consumeRateLimitBudget(params: {
  key: string;
  cost: number;
  maxBudget: number;
  windowSeconds: number;
}): Promise<{ allowed: boolean; remaining: number; retryAfterSeconds: number }> {
  const { key, maxBudget, windowSeconds } = params;
  const cost = Math.max(1, Math.floor(params.cost));
  const nowMs = Date.now();
  const windowMs = windowSeconds * 1000;

  try {
    const sql = await getSql();
    if (sql) {
      const existing = await sql`
        SELECT count, EXTRACT(EPOCH FROM (NOW() - window_start))::int AS elapsed
        FROM rate_limits
        WHERE bucket_key = ${key}
        LIMIT 1
      `;

      const row = existing[0];
      const elapsed = row ? Math.max(0, Number(row.elapsed) || 0) : windowSeconds + 1;
      const currentUsed = row && elapsed < windowSeconds ? Number(row.count) || 0 : 0;

      if (currentUsed + cost > maxBudget) {
        return {
          allowed: false,
          remaining: Math.max(0, maxBudget - currentUsed),
          retryAfterSeconds: Math.max(1, windowSeconds - elapsed),
        };
      }

      if (!row || elapsed >= windowSeconds) {
        await sql`
          INSERT INTO rate_limits (bucket_key, count, window_start)
          VALUES (${key}, ${cost}, NOW())
          ON CONFLICT (bucket_key) DO UPDATE
          SET count = ${cost}, window_start = NOW()
        `;
        return {
          allowed: true,
          remaining: Math.max(0, maxBudget - cost),
          retryAfterSeconds: 0,
        };
      }

      await sql`
        UPDATE rate_limits
        SET count = count + ${cost}
        WHERE bucket_key = ${key}
      `;
      return {
        allowed: true,
        remaining: Math.max(0, maxBudget - (currentUsed + cost)),
        retryAfterSeconds: 0,
      };
    }
  } catch {
    // Fall back to memory bucket if DB check fails transiently
  }

  const existing = memoryBuckets.get(key);
  if (!existing || nowMs - existing.windowStartMs >= windowMs) {
    if (cost > maxBudget) {
      return { allowed: false, remaining: maxBudget, retryAfterSeconds: windowSeconds };
    }
    memoryBuckets.set(key, { count: cost, windowStartMs: nowMs });
    return { allowed: true, remaining: Math.max(0, maxBudget - cost), retryAfterSeconds: 0 };
  }
  if (existing.count + cost > maxBudget) {
    const elapsedSec = Math.floor((nowMs - existing.windowStartMs) / 1000);
    return {
      allowed: false,
      remaining: Math.max(0, maxBudget - existing.count),
      retryAfterSeconds: Math.max(1, windowSeconds - elapsedSec),
    };
  }
  existing.count += cost;
  return {
    allowed: true,
    remaining: Math.max(0, maxBudget - existing.count),
    retryAfterSeconds: 0,
  };
}
