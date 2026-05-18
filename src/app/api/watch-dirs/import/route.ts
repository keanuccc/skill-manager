import { NextResponse } from "next/server";
import { importSkillFromDir } from "@/lib/skill-manager";

export async function POST(request: Request) {
  const { sourceDir, skillName, overwrite } = await request.json();
  const result = importSkillFromDir(sourceDir, skillName, overwrite || false);
  return NextResponse.json(result);
}
