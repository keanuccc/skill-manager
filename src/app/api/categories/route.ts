import { NextResponse } from "next/server";
import {
  getCategories,
  createCategory,
  renameCategory,
  deleteCategory,
  reorderCategories,
} from "@/lib/skill-manager";

export async function GET() {
  const config = getCategories();
  return NextResponse.json(config);
}

export async function POST(request: Request) {
  const { name } = await request.json();
  const item = createCategory(name);
  return NextResponse.json(item);
}

export async function PATCH(request: Request) {
  const body = await request.json();
  if (body.action === "delete" && body.id) {
    deleteCategory(body.id);
    return NextResponse.json({ success: true });
  }
  if (body.orderedIds) {
    reorderCategories(body.orderedIds);
    return NextResponse.json({ success: true });
  }
  if (body.id && body.name) {
    renameCategory(body.id, body.name);
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ success: false }, { status: 400 });
}
