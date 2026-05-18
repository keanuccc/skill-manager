import { NextResponse } from "next/server";
import { importSkillFromContent } from "@/lib/skill-manager";

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") || "";

  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      const skillName = formData.get("skillName") as string;
      const overwrite = formData.get("overwrite") === "true";

      if (!file || !skillName) {
        return NextResponse.json({ error: "Missing file or skillName" }, { status: 400 });
      }

      const content = await file.text();
      const result = importSkillFromContent(skillName, content, overwrite);
      return NextResponse.json(result);
    }

    const { url, skillName, overwrite } = await request.json();
    if (!url || !skillName) {
      return NextResponse.json({ error: "Missing url or skillName" }, { status: 400 });
    }

    const res = await fetch(url);
    if (!res.ok) {
      return NextResponse.json({ error: `Fetch failed: ${res.status}` }, { status: 400 });
    }
    const content = await res.text();
    const result = importSkillFromContent(skillName, content, overwrite || false);
    return NextResponse.json(result);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
