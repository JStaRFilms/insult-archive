import { NextRequest, NextResponse } from "next/server";
import { getAllSummaries } from "@/lib/social-store";
import { DEVICE_STORAGE_KEY } from "@/lib/device-tag";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const fromHeader = req.headers.get("x-device-id")?.trim();
  const fromCookie = req.cookies.get(DEVICE_STORAGE_KEY)?.value?.trim();
  const deviceId = (fromHeader || fromCookie || "").slice(0, 128) || null;

  const data = await getAllSummaries(deviceId);
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}
