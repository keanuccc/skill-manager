import { NextResponse } from "next/server";
import { assignSkillToCategory } from "@/lib/skill-manager";

export async function PUT(request: Request) {
  const { skillName, categoryId, agent } = await request.json();
  assignSkillToCategory(agent || "claude", skillName, categoryId);
  return NextResponse.json({ success: true });
}
