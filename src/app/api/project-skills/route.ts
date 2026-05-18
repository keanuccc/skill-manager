import { NextResponse } from "next/server";
import {
  getProjectSchemes,
  saveProjectScheme,
  deleteProjectScheme,
  applyProjectScheme,
} from "@/lib/skill-manager";

export async function GET() {
  const schemes = getProjectSchemes();
  return NextResponse.json(schemes);
}

export async function POST(request: Request) {
  const scheme = await request.json();
  scheme.createdAt = new Date().toISOString();
  scheme.updatedAt = scheme.createdAt;
  try {
    saveProjectScheme(scheme);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
  return NextResponse.json({ success: true });
}

export async function PUT(request: Request) {
  const { name, targetPath } = await request.json();
  try {
    const result = applyProjectScheme(name, targetPath);
    return NextResponse.json(result);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const { name, ...updates } = await request.json();
  const { getProjectScheme } = await import("@/lib/skill-manager");
  const existing = getProjectScheme(name);
  if (!existing) {
    return NextResponse.json({ error: "Scheme not found" }, { status: 404 });
  }
  const updated = { ...existing, ...updates, updatedAt: new Date().toISOString() };
  saveProjectScheme(updated);
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const { name } = await request.json();
  const ok = deleteProjectScheme(name);
  return NextResponse.json({ success: ok });
}
