import { NextResponse } from "next/server";
import { importSkillFromContent } from "@/lib/skill-manager";

const MAX_CONTENT_SIZE = 1024 * 1024; // 1MB
const FETCH_TIMEOUT = 10000; // 10s

function isInternalUrl(urlStr: string): boolean {
  try {
    const u = new URL(urlStr);
    const host = u.hostname;
    if (host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0") return true;
    if (host.startsWith("10.") || host.startsWith("192.168.") || host.startsWith("169.254.")) return true;
    if (host.match(/^172\.(16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31)\./)) return true;
    if (u.protocol !== "http:" && u.protocol !== "https:") return true;
    return false;
  } catch {
    return true;
  }
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") || "";

  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      const skillName = formData.get("skillName") as string;
      const overwrite = formData.get("overwrite") === "true";
      const agentId = (formData.get("agent") as string) || "claude";

      if (!file || !skillName) {
        return NextResponse.json({ error: "Missing file or skillName" }, { status: 400 });
      }

      if (file.size > MAX_CONTENT_SIZE) {
        return NextResponse.json({ error: "File too large (max 1MB)" }, { status: 400 });
      }

      const content = await file.text();
      const result = importSkillFromContent(agentId, skillName, content, overwrite);
      return NextResponse.json(result);
    }

    const { url, skillName, overwrite, agent } = await request.json();
    const agentId = agent || "claude";
    if (!url || !skillName) {
      return NextResponse.json({ error: "Missing url or skillName" }, { status: 400 });
    }

    if (isInternalUrl(url)) {
      return NextResponse.json({ error: "URL pointing to internal network is not allowed" }, { status: 400 });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

    let res: Response;
    try {
      res = await fetch(url, { signal: controller.signal, redirect: "follow" });
    } catch (e: unknown) {
      clearTimeout(timeout);
      const msg = e instanceof Error ? e.message : "Fetch failed";
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    clearTimeout(timeout);

    // 重定向后再次校验最终地址，防止通过重定向绕过内网拦截
    if (isInternalUrl(res.url)) {
      return NextResponse.json({ error: "Redirected to internal network is not allowed" }, { status: 400 });
    }

    if (!res.ok) {
      return NextResponse.json({ error: `Fetch failed: ${res.status}` }, { status: 400 });
    }

    const content = await res.text();
    if (content.length > MAX_CONTENT_SIZE) {
      return NextResponse.json({ error: "Content too large (max 1MB)" }, { status: 400 });
    }

    const result = importSkillFromContent(agentId, skillName, content, overwrite || false);
    return NextResponse.json(result);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
