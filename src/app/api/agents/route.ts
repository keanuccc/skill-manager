import { NextResponse } from "next/server";
import { getAgents, addAgent, removeAgent } from "@/lib/skill-manager";

export async function GET() {
  return NextResponse.json(getAgents());
}

export async function POST(request: Request) {
  const { name, skillsDir } = await request.json();
  try {
    const agent = addAgent(name || "", skillsDir);
    return NextResponse.json(agent);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { id } = await request.json();
  const ok = removeAgent(id);
  return NextResponse.json({ success: ok });
}
