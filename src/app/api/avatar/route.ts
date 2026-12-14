import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { getSql } from "@/lib/db";
import {
  MAX_AVATAR_UPLOAD_BYTES,
  processDuotoneAvatar,
  saveLocalAvatar,
} from "@/lib/duotone";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Sign in to upload a profile picture." }, { status: 401 });
  }

  const rl = await checkRateLimit({
    key: `avatar-upload:${user.id}`,
    maxRequests: 15,
    windowSeconds: 3600,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Avatar upload limit reached. Try again in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form upload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "Missing image file." }, { status: 400 });
  }

  if (file.size > MAX_AVATAR_UPLOAD_BYTES) {
    return NextResponse.json({ error: "Image is too large (max 4 MB)." }, { status: 413 });
  }

  try {
    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const duotoneJpeg = await processDuotoneAvatar(rawBuffer);
    const b64 = duotoneJpeg.toString("base64");
    const avatarUrl = `/api/avatar/${user.username}?v=${Date.now()}`;

    const sql = await getSql();
    if (sql) {
      await sql`
        UPDATE users
        SET avatar_url = ${avatarUrl}, avatar_data = ${b64}
        WHERE id = ${user.id}
      `;
    } else {
      saveLocalAvatar(user.username, b64);
    }

    return NextResponse.json({
      ok: true,
      avatarUrl,
      bytes: duotoneJpeg.byteLength,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not process image.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
