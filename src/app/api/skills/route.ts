import { NextResponse } from "next/server";
import { scanSkills, enableSkill, disableSkill } from "@/lib/skill-manager";

export async function GET() {
  const skills = scanSkills();
  return NextResponse.json(skills);
}

export async function PATCH(request: Request) {
  const { name, enabled } = await request.json();
  const ok = enabled ? enableSkill(name) : disableSkill(name);
  return NextResponse.json({ success: ok, name, enabled });
}
