import { NextRequest, NextResponse } from "next/server";
import { scanSkills, enableSkill, disableSkill, batchToggleSkills, markSkillGlobal, unmarkSkillGlobal, getSkillContent, deleteSkill } from "@/lib/skill-manager";

export async function GET(request: NextRequest) {
  const agentId = request.nextUrl.searchParams.get("agent") || "claude";
  const name = request.nextUrl.searchParams.get("name");
  if (name) {
    const result = getSkillContent(agentId, name);
    if (!result) return NextResponse.json({ error: "Skill not found" }, { status: 404 });
    return NextResponse.json(result);
  }
  const skills = scanSkills(agentId);
  return NextResponse.json(skills);
}

export async function PATCH(request: Request) {
  const body = await request.json();
  const agentId = body.agent || "claude";

  if (body.action === "delete") {
    const ok = deleteSkill(agentId, body.name);
    if (!ok) return NextResponse.json({ error: "Skill not found" }, { status: 404 });
    return NextResponse.json({ success: true, name: body.name });
  }
  if (body.action === "markGlobal") {
    markSkillGlobal(agentId, body.name);
    return NextResponse.json({ success: true, name: body.name, isGlobal: true });
  }
  if (body.action === "unmarkGlobal") {
    unmarkSkillGlobal(agentId, body.name);
    return NextResponse.json({ success: true, name: body.name, isGlobal: false });
  }
  if (body.names && Array.isArray(body.names)) {
    const results = batchToggleSkills(agentId, body.names, body.enabled);
    return NextResponse.json({ results });
  }
  const { name, enabled } = body;
  const ok = enabled ? enableSkill(agentId, name) : disableSkill(agentId, name);
  return NextResponse.json({ success: ok, name, enabled });
}
