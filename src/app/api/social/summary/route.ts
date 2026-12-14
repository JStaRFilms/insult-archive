import { NextResponse } from "next/server";
import { getAllSummaries } from "@/lib/social-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getAllSummaries();
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}
