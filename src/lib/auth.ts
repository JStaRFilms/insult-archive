import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import type { AuthSessionUser } from "@/data/types";
import { getSql } from "./db";

export const SESSION_COOKIE_NAME = "insult_session";
const SESSION_TTL_DAYS = 30;

export const RESERVED_USERNAMES = new Set([
  "api",
  "login",
  "signin",
  "signup",
  "register",
  "logout",
  "upload",
  "submit",
  "drop",
  "new",
  "edit",
  "exhibit",
  "exhibits",
  "stats",
  "leaderboard",
  "explore",
  "feed",
  "shame",
  "settings",
  "account",
  "profile",
  "admin",
  "about",
  "privacy",
  "terms",
  "help",
  "u",
  "user",
  "users",
  "sitemap",
  "robots",
  "manifest",
  "icon",
  "apple-icon",
  "opengraph-image",
  "favicon",
  "static",
  "public",
  "assets",
  "vercel",
  "jstarstudios",
]);

const ACCENT_SWATCHES = [
  "#C22B24",
  "#9B1D20",
  "#B45309",
  "#0F766E",
  "#1D4ED8",
  "#6D28D9",
  "#BE185D",
  "#3F6212",
];

// Local dev in-memory fallback when DATABASE_URL is absent
interface LocalUser {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  accentHex: string;
  passwordHash: string;
}
const localUsers = new Map<string, LocalUser>();
const localSessions = new Map<string, { userId: string; expiresAt: number }>();

export function pickAccentForUsername(username: string): string {
  let h = 2166136261;
  for (let i = 0; i < username.length; i++) {
    h ^= username.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ACCENT_SWATCHES[(h >>> 0) % ACCENT_SWATCHES.length];
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase().replace(/^@+/, "");
}

export function validateUsername(raw: string): { ok: true; username: string } | { ok: false; error: string } {
  const username = normalizeUsername(raw);
  if (username.length < 2 || username.length > 24) {
    return { ok: false, error: "Username must be 2 to 24 characters." };
  }
  if (!/^[a-z0-9][a-z0-9_-]*$/.test(username)) {
    return {
      ok: false,
      error: "Username can only use lowercase letters, numbers, hyphens, and underscores.",
    };
  }
  if (RESERVED_USERNAMES.has(username)) {
    return { ok: false, error: "That username is reserved. Pick another one." };
  }
  return { ok: true, username };
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string | null | undefined): boolean {
  if (!storedHash || !storedHash.startsWith("scrypt:")) return false;
  const parts = storedHash.split(":");
  if (parts.length !== 3) return false;
  const [, salt, hex] = parts;
  if (!salt || !hex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(`insult-session:${token}`).digest("hex");
}

export function getClientIpHash(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const real = req.headers.get("x-real-ip")?.trim();
  const ip = fwd || real || "unknown";
  return crypto.createHash("sha256").update(`insult-ip:${ip}`).digest("hex").slice(0, 16);
}

export async function createUserAccount(params: {
  username: string;
  password: string;
  displayName?: string;
}): Promise<{ user: AuthSessionUser; sessionToken: string }> {
  const check = validateUsername(params.username);
  if (!check.ok) {
    throw new Error(check.error);
  }
  const password = params.password;
  if (typeof password !== "string" || password.length < 6 || password.length > 128) {
    throw new Error("Password must be between 6 and 128 characters.");
  }
  const displayName = (params.displayName || check.username)
    .replace(/[\u0000-\u001F\u007F<>]/g, "")
    .trim()
    .slice(0, 40) || check.username;

  const id = `usr_${crypto.randomBytes(8).toString("hex")}`;
  const accentHex = pickAccentForUsername(check.username);
  const passwordHash = hashPassword(password);

  const sql = await getSql();
  if (sql) {
    const existing = await sql`
      SELECT id FROM users WHERE username = ${check.username} LIMIT 1
    `;
    if (existing.length > 0) {
      throw new Error(`@${check.username} is already taken.`);
    }
    await sql`
      INSERT INTO users (id, username, display_name, bio, avatar_url, accent_hex, password_hash)
      VALUES (${id}, ${check.username}, ${displayName}, '', NULL, ${accentHex}, ${passwordHash})
    `;
    const sessionToken = await createSession(id);
    return {
      user: {
        id,
        username: check.username,
        displayName,
        bio: "",
        avatarUrl: null,
        accentHex,
      },
      sessionToken,
    };
  }

  if (check.username === "john" || localUsers.has(check.username)) {
    throw new Error(`@${check.username} is already taken.`);
  }
  localUsers.set(check.username, {
    id,
    username: check.username,
    displayName,
    bio: "",
    avatarUrl: null,
    accentHex,
    passwordHash,
  });
  const sessionToken = await createSession(id);
  return {
    user: { id, username: check.username, displayName, bio: "", avatarUrl: null, accentHex },
    sessionToken,
  };
}

export async function authenticateUser(params: {
  username: string;
  password: string;
}): Promise<{ user: AuthSessionUser; sessionToken: string } | null> {
  const username = normalizeUsername(params.username);
  if (!username || !params.password) return null;

  const sql = await getSql();
  if (sql) {
    const rows = await sql`
      SELECT id, username, display_name, bio, avatar_url, accent_hex, password_hash
      FROM users
      WHERE username = ${username}
      LIMIT 1
    `;
    const row = rows[0];
    if (!row || !verifyPassword(params.password, row.password_hash as string | null)) {
      return null;
    }
    const sessionToken = await createSession(String(row.id));
    return {
      user: {
        id: String(row.id),
        username: String(row.username),
        displayName: String(row.display_name),
        bio: String(row.bio || ""),
        avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
        accentHex: String(row.accent_hex || "#C22B24"),
      },
      sessionToken,
    };
  }

  const local = localUsers.get(username);
  if (!local || !verifyPassword(params.password, local.passwordHash)) return null;
  const sessionToken = await createSession(local.id);
  return {
    user: {
      id: local.id,
      username: local.username,
      displayName: local.displayName,
      bio: local.bio,
      avatarUrl: local.avatarUrl,
      accentHex: local.accentHex,
    },
    sessionToken,
  };
}

export async function createSession(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  const sql = await getSql();
  if (sql) {
    await sql`
      INSERT INTO sessions (token_hash, user_id, expires_at)
      VALUES (${tokenHash}, ${userId}, ${expiresAt.toISOString()})
    `;
    return token;
  }

  localSessions.set(tokenHash, { userId, expiresAt: expiresAt.getTime() });
  return token;
}

export async function revokeSession(token: string | null | undefined): Promise<void> {
  if (!token) return;
  const tokenHash = hashSessionToken(token);
  const sql = await getSql();
  if (sql) {
    await sql`DELETE FROM sessions WHERE token_hash = ${tokenHash}`;
    return;
  }
  localSessions.delete(tokenHash);
}

export async function getUserBySessionToken(token: string | null | undefined): Promise<AuthSessionUser | null> {
  if (!token || token.length < 16) return null;
  const tokenHash = hashSessionToken(token);
  const sql = await getSql();

  if (sql) {
    const rows = await sql`
      SELECT u.id, u.username, u.display_name, u.bio, u.avatar_url, u.accent_hex
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ${tokenHash}
        AND s.expires_at > NOW()
      LIMIT 1
    `;
    const row = rows[0];
    if (!row) return null;
    return {
      id: String(row.id),
      username: String(row.username),
      displayName: String(row.display_name),
      bio: String(row.bio || ""),
      avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
      accentHex: String(row.accent_hex || "#C22B24"),
    };
  }

  const sess = localSessions.get(tokenHash);
  if (!sess || sess.expiresAt <= Date.now()) return null;
  for (const u of localUsers.values()) {
    if (u.id === sess.userId) {
      return {
        id: u.id,
        username: u.username,
        displayName: u.displayName,
        bio: u.bio,
        avatarUrl: u.avatarUrl,
        accentHex: u.accentHex,
      };
    }
  }
  return null;
}

export async function getCurrentUser(): Promise<AuthSessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    return await getUserBySessionToken(token);
  } catch {
    return null;
  }
}

export async function getCurrentUserFromRequest(req: NextRequest): Promise<AuthSessionUser | null> {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return getUserBySessionToken(token);
}

export function sessionCookieOptions(maxAgeSeconds = SESSION_TTL_DAYS * 24 * 60 * 60) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
