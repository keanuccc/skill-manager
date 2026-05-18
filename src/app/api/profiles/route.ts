import { NextResponse } from "next/server";
import { getProfiles, saveProfile, deleteProfile, applyProfile } from "@/lib/skill-manager";

export async function GET() {
  const profiles = getProfiles();
  return NextResponse.json(profiles);
}

export async function POST(request: Request) {
  const profile = await request.json();
  try {
    saveProfile(profile);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
  return NextResponse.json({ success: true });
}

export async function PUT(request: Request) {
  const { name } = await request.json();
  const result = applyProfile(name);
  return NextResponse.json(result);
}

export async function DELETE(request: Request) {
  const { name } = await request.json();
  const ok = deleteProfile(name);
  return NextResponse.json({ success: ok });
}
