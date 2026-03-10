import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { TOKEN_COOKIE } from "@/lib/auth/token";

const protectedPrefixes = ["/dashboard", "/projects"];
const publicOnlyPrefixes = ["/login", "/register"];

export function middleware(request: NextRequest) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const { pathname } = request.nextUrl;

  const isProtected = protectedPrefixes.some((prefix) => pathname.startsWith(prefix));
  const isPublicOnly = publicOnlyPrefixes.some((prefix) => pathname.startsWith(prefix));

  if (isProtected && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isPublicOnly && token) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/projects/:path*", "/login", "/register"],
};
