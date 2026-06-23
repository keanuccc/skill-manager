import { NextResponse } from "next/server";
import { scanWatchDir, scanAllWatchDirs } from "@/lib/skill-manager";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    if (body.path) {
      const skills = scanWatchDir(body.path);
      return NextResponse.json([{ skills }]);
    }
    const results = scanAllWatchDirs();
    return NextResponse.json(results);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
