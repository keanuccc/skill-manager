import { NextResponse } from "next/server";
import { scanWatchDir, scanAllWatchDirs } from "@/lib/skill-manager";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const agentId = body.agent || "claude";
    if (body.path) {
      const skills = scanWatchDir(agentId, body.path);
      return NextResponse.json([{ skills }]);
    }
    const results = scanAllWatchDirs(agentId);
    return NextResponse.json(results);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
