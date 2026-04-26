import { NextResponse } from "next/server";
import { scanSkills, enableSkill, disableSkill, markSkillGlobal, unmarkSkillGlobal } from "@/lib/skill-manager";

export async function GET() {
  const skills = scanSkills();
  return NextResponse.json(skills);
}

export async function PATCH(request: Request) {
  const body = await request.json();
  if (body.action === "markGlobal") {
    markSkillGlobal(body.name);
    return NextResponse.json({ success: true, name: body.name, isGlobal: true });
  }
  if (body.action === "unmarkGlobal") {
    unmarkSkillGlobal(body.name);
    return NextResponse.json({ success: true, name: body.name, isGlobal: false });
  }
  const { name, enabled } = body;
  const ok = enabled ? enableSkill(name) : disableSkill(name);
  return NextResponse.json({ success: ok, name, enabled });
}
