import { NextRequest, NextResponse } from "next/server";
import {
  getProjectSchemes,
  saveProjectScheme,
  deleteProjectScheme,
  applyProjectScheme,
} from "@/lib/skill-manager";

export async function GET(request: NextRequest) {
  const agentId = request.nextUrl.searchParams.get("agent") || "claude";
  const schemes = getProjectSchemes(agentId);
  return NextResponse.json(schemes);
}

export async function POST(request: Request) {
  const scheme = await request.json();
  const agentId = scheme.agent || "claude";
  delete scheme.agent;
  scheme.createdAt = new Date().toISOString();
  scheme.updatedAt = scheme.createdAt;
  try {
    saveProjectScheme(agentId, scheme);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
  return NextResponse.json({ success: true });
}

export async function PUT(request: Request) {
  const { name, targetPath, targetAgentId, agent } = await request.json();
  try {
    const result = applyProjectScheme(agent || "claude", name, targetPath, targetAgentId);
    return NextResponse.json(result);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const { name, ...updates } = await request.json();
  const agentId = updates.agent || "claude";
  delete updates.agent;
  const { getProjectScheme } = await import("@/lib/skill-manager");
  const existing = getProjectScheme(agentId, name);
  if (!existing) {
    return NextResponse.json({ error: "Scheme not found" }, { status: 404 });
  }
  const updated = { ...existing, ...updates, updatedAt: new Date().toISOString() };
  saveProjectScheme(agentId, updated);
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const { name, agent } = await request.json();
  const ok = deleteProjectScheme(agent || "claude", name);
  return NextResponse.json({ success: ok });
}
