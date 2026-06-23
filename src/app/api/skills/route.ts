import { NextRequest, NextResponse } from "next/server";
import { scanSkills, enableSkill, disableSkill, batchToggleSkills, markSkillGlobal, unmarkSkillGlobal, getSkillContent, deleteSkill } from "@/lib/skill-manager";

export async function GET(request: NextRequest) {
  const name = request.nextUrl.searchParams.get("name");
  if (name) {
    const result = getSkillContent(name);
    if (!result) return NextResponse.json({ error: "Skill not found" }, { status: 404 });
    return NextResponse.json(result);
  }
  const skills = scanSkills();
  return NextResponse.json(skills);
}

export async function PATCH(request: Request) {
  const body = await request.json();

  if (body.action === "delete") {
    const ok = deleteSkill(body.name);
    if (!ok) return NextResponse.json({ error: "Skill not found" }, { status: 404 });
    return NextResponse.json({ success: true, name: body.name });
  }
  if (body.action === "markGlobal") {
    markSkillGlobal(body.name);
    return NextResponse.json({ success: true, name: body.name, isGlobal: true });
  }
  if (body.action === "unmarkGlobal") {
    unmarkSkillGlobal(body.name);
    return NextResponse.json({ success: true, name: body.name, isGlobal: false });
  }
  if (body.names && Array.isArray(body.names)) {
    const results = batchToggleSkills(body.names, body.enabled);
    return NextResponse.json({ results });
  }
  const { name, enabled } = body;
  const ok = enabled ? enableSkill(name) : disableSkill(name);
  return NextResponse.json({ success: ok, name, enabled });
}
