import { NextRequest, NextResponse } from "next/server";
import {
  createUserAccount,
  getClientIpHash,
  sessionCookieOptions,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ipHash = getClientIpHash(req);
  const rl = await checkRateLimit({
    key: `signup:${ipHash}`,
    maxRequests: 10,
    windowSeconds: 3600,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many signups from this network. Try again in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body: { username?: string; password?: string; displayName?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  try {
    const { user, sessionToken } = await createUserAccount({
      username: String(body.username || ""),
      password: String(body.password || ""),
      displayName: body.displayName ? String(body.displayName) : undefined,
    });
    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set({ ...sessionCookieOptions(), value: sessionToken });
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create account";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
