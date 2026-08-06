import { NextRequest, NextResponse } from "next/server";
import { getWatchDirs, addWatchDir, removeWatchDir } from "@/lib/skill-manager";

export async function GET(request: NextRequest) {
  const agentId = request.nextUrl.searchParams.get("agent") || "claude";
  return NextResponse.json(getWatchDirs(agentId));
}

export async function POST(request: Request) {
  const { path, label, agent } = await request.json();
  try {
    const entry = addWatchDir(agent || "claude", path, label);
    return NextResponse.json(entry);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { path, agent } = await request.json();
  const ok = removeWatchDir(agent || "claude", path);
  return NextResponse.json({ success: ok });
}
