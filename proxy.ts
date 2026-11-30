import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE } from "./server/auth/cookie-helper";

export function proxy(request: NextRequest) {
  if (request.cookies.has(AUTH_COOKIE)) return NextResponse.next();
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: ["/admin/:path*", "/portal/:path*"],
};
