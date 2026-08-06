import { NextRequest, NextResponse } from "next/server";
import {
  getCategories,
  createCategory,
  renameCategory,
  deleteCategory,
  reorderCategories,
} from "@/lib/skill-manager";

export async function GET(request: NextRequest) {
  const agentId = request.nextUrl.searchParams.get("agent") || "claude";
  const config = getCategories(agentId);
  return NextResponse.json(config);
}

export async function POST(request: Request) {
  const { name, agent } = await request.json();
  const item = createCategory(agent || "claude", name);
  return NextResponse.json(item);
}

export async function PATCH(request: Request) {
  const body = await request.json();
  const agentId = body.agent || "claude";
  if (body.action === "delete" && body.id) {
    deleteCategory(agentId, body.id);
    return NextResponse.json({ success: true });
  }
  if (body.orderedIds) {
    reorderCategories(agentId, body.orderedIds);
    return NextResponse.json({ success: true });
  }
  if (body.id && body.name) {
    renameCategory(agentId, body.id, body.name);
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ success: false }, { status: 400 });
}
