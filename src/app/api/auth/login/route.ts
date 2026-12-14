import { NextRequest, NextResponse } from "next/server";
import {
  authenticateUser,
  getClientIpHash,
  sessionCookieOptions,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ipHash = getClientIpHash(req);
  const rl = await checkRateLimit({
    key: `login:${ipHash}`,
    maxRequests: 25,
    windowSeconds: 900,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Wait ${rl.retryAfterSeconds}s and try again.` },
      { status: 429 }
    );
  }

  let body: { username?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const result = await authenticateUser({
    username: String(body.username || ""),
    password: String(body.password || ""),
  });

  if (!result) {
    return NextResponse.json(
      { error: "Invalid username or password." },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ user: result.user });
  res.cookies.set({ ...sessionCookieOptions(), value: result.sessionToken });
  return res;
}
