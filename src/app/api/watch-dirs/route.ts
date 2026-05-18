import { NextResponse } from "next/server";
import { getWatchDirs, addWatchDir, removeWatchDir } from "@/lib/skill-manager";

export async function GET() {
  return NextResponse.json(getWatchDirs());
}

export async function POST(request: Request) {
  const { path, label } = await request.json();
  try {
    const entry = addWatchDir(path, label);
    return NextResponse.json(entry);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { path } = await request.json();
  const ok = removeWatchDir(path);
  return NextResponse.json({ success: ok });
}
