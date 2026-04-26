import { NextResponse } from "next/server";
import { assignSkillToCategory } from "@/lib/skill-manager";

export async function PUT(request: Request) {
  const { skillName, categoryId } = await request.json();
  assignSkillToCategory(skillName, categoryId);
  return NextResponse.json({ success: true });
}
