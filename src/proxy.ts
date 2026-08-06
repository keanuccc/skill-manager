import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ALLOWED_HOSTS = new Set([
  "localhost:3005",
  "127.0.0.1:3005",
  "[::1]:3005",
]);

const ALLOWED_ORIGINS = new Set([
  "http://localhost:3005",
  "http://127.0.0.1:3005",
  "http://[::1]:3005",
]);

export function proxy(request: NextRequest) {
  const method = request.method;

  // 只保护会修改状态的请求；GET/HEAD/OPTIONS 保持放行
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return NextResponse.next();
  }

  // Host 校验：防止通过其他域名访问本地服务
  const host = (request.headers.get("host") || "").toLowerCase();
  if (!ALLOWED_HOSTS.has(host)) {
    return NextResponse.json({ error: "Forbidden host" }, { status: 403 });
  }

  // Origin 校验：浏览器跨站请求会带 Origin，非本机来源一律拒绝（防 CSRF/DNS rebinding）
  const origin = request.headers.get("origin");
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
