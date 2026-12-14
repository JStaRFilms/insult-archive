import { NextRequest } from "next/server";
import { getSql } from "@/lib/db";
import { getLocalAvatar } from "@/lib/duotone";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params;
  const clean = username.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_-]{1,23}$/.test(clean)) {
    return new Response("Not found", { status: 404 });
  }

  let b64: string | null = null;
  const sql = await getSql();
  if (sql) {
    const rows = await sql`
      SELECT avatar_data
      FROM users
      WHERE username = ${clean}
      LIMIT 1
    `;
    b64 = (rows[0]?.avatar_data as string | null | undefined) || null;
  } else {
    b64 = getLocalAvatar(clean);
  }

  if (!b64) {
    return new Response("Not found", { status: 404 });
  }

  const bytes = Buffer.from(b64, "base64");
  return new Response(bytes, {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(bytes.byteLength),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
