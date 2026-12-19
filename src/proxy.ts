import { NextResponse, type NextRequest } from "next/server";
import {
  AUTH_COOKIE_NAME,
  ROLE_HOME_PATH,
  ROLE_ROUTE_PREFIXES,
} from "@/lib/auth/constants";
import { verifySessionToken } from "@/lib/auth/crypto";

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  // Protect role-specific dashboards
  const matchedRoleRoute = ROLE_ROUTE_PREFIXES.find(
    (entry) =>
      pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)
  );

  if (matchedRoleRoute) {
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }

    if (session.role !== matchedRoleRoute.role) {
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }

    return NextResponse.next();
  }

  // Redirect already authenticated users away from the login page
  if (pathname === "/login" && session) {
    return NextResponse.redirect(
      new URL(ROLE_HOME_PATH[session.role], request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/teacher/:path*",
    "/student/:path*",
    "/login",
  ],
};
