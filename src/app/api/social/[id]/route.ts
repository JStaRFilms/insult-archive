import { NextRequest, NextResponse } from "next/server";
import { getClientIpHash, getCurrentUserFromRequest } from "@/lib/auth";
import { DEVICE_STORAGE_KEY } from "@/lib/device-tag";
import { getExhibitByIdAny } from "@/lib/dossier-store";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  addComment,
  getExhibitSocial,
  REACTION_KEYS,
  ReactionKey,
  toggleCommentUpvote,
  toggleReaction,
} from "@/lib/social-store";

export const dynamic = "force-dynamic";

function resolveDeviceId(req: NextRequest, bodyDeviceId?: string): string {
  const fromHeader = req.headers.get("x-device-id")?.trim();
  const fromCookie = req.cookies.get(DEVICE_STORAGE_KEY)?.value?.trim();
  const id = bodyDeviceId?.trim() || fromHeader || fromCookie || "";
  return id.slice(0, 128);
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!(await getExhibitByIdAny(id))) {
    return NextResponse.json({ error: "Exhibit not found" }, { status: 404 });
  }
  const deviceId = resolveDeviceId(req);
  const state = await getExhibitSocial(id, deviceId || null);
  return NextResponse.json(state, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!(await getExhibitByIdAny(id))) {
    return NextResponse.json({ error: "Exhibit not found" }, { status: 404 });
  }

  let payload: {
    action?: string;
    deviceId?: string;
    body?: string;
    reaction?: string;
    commentId?: string;
  };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const deviceId = resolveDeviceId(req, payload.deviceId);
  if (!deviceId) {
    return NextResponse.json({ error: "Missing device tag identifier" }, { status: 400 });
  }

  try {
    if (payload.action === "comment") {
      const ipHash = getClientIpHash(req);
      const rl = await checkRateLimit({
        key: `comment:${ipHash}`,
        maxRequests: 25,
        windowSeconds: 300,
      });
      if (!rl.allowed) {
        return NextResponse.json(
          { error: `Slow down — wait ${rl.retryAfterSeconds}s before posting again.` },
          { status: 429 }
        );
      }

      const user = await getCurrentUserFromRequest(req);
      const state = await addComment({
        exhibitId: id,
        deviceId,
        body: String(payload.body || ""),
        user,
      });
      return NextResponse.json(state);
    }

    if (payload.action === "react") {
      const reaction = payload.reaction as ReactionKey;
      if (!REACTION_KEYS.includes(reaction)) {
        return NextResponse.json({ error: "Invalid reaction key" }, { status: 400 });
      }
      const state = await toggleReaction({
        exhibitId: id,
        deviceId,
        reaction,
      });
      return NextResponse.json(state);
    }

    if (payload.action === "upvote") {
      if (!payload.commentId) {
        return NextResponse.json({ error: "Missing commentId" }, { status: 400 });
      }
      const state = await toggleCommentUpvote({
        exhibitId: id,
        commentId: String(payload.commentId),
        deviceId,
      });
      return NextResponse.json(state);
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
