import { NextRequest, NextResponse } from "next/server";
import { STUDY_COOKIE, newBrowserToken, validBrowserToken } from "@/lib/browser-identity";

export function proxy(request: NextRequest) {
  if (validBrowserToken(request.cookies.get(STUDY_COOKIE)?.value)) return NextResponse.next();
  if (request.method !== "GET" && request.method !== "HEAD") return new NextResponse("Identidad de navegador requerida", { status: 403 });
  const response = NextResponse.redirect(request.nextUrl);
  response.cookies.set(STUDY_COOKIE, newBrowserToken(), {
    httpOnly: true, secure: !!process.env.VERCEL || request.nextUrl.protocol === "https:",
    sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 * 5,
  });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/dashboard", "/aws", "/claude", "/interviews", "/history/:path*", "/analytics", "/study/:path*", "/account", "/architecture-game"] };
