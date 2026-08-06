import { NextRequest, NextResponse } from "next/server";
import { getProfiles, saveProfile, deleteProfile, applyProfile } from "@/lib/skill-manager";

export async function GET(request: NextRequest) {
  const agentId = request.nextUrl.searchParams.get("agent") || "claude";
  const profiles = getProfiles(agentId);
  return NextResponse.json(profiles);
}

export async function POST(request: Request) {
  const profile = await request.json();
  const agentId = profile.agent || "claude";
  delete profile.agent;
  try {
    saveProfile(agentId, profile);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
  return NextResponse.json({ success: true });
}

export async function PUT(request: Request) {
  const { name, agent } = await request.json();
  const result = applyProfile(agent || "claude", name);
  return NextResponse.json(result);
}

export async function DELETE(request: Request) {
  const { name, agent } = await request.json();
  const ok = deleteProfile(agent || "claude", name);
  return NextResponse.json({ success: ok });
}
