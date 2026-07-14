import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getIronSession } from "iron-session";
import { sessionOptions } from "@/lib/session-options";
import { getDashboardPath } from "@/lib/auth";
import type { SessionData } from "@/lib/auth-session";
import type { UserRole } from "@/lib/data";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const session = await getIronSession<SessionData>(req, res, sessionOptions);

  const { pathname } = req.nextUrl;
  const user = session.user;

  const isPublicPage = pathname === "/" || pathname === "/login" || pathname === "/signup" || pathname === "/verify-email" || pathname.startsWith("/verify");
  const isAuthApi = pathname.startsWith("/api/auth/");
  const isDashboard = pathname.startsWith("/dashboard");
  const isProtectedApi = pathname.startsWith("/api/") && !isAuthApi;

  // Logged-in users should never see login/signup pages
  if (user && (pathname === "/login" || pathname === "/signup")) {
    return NextResponse.redirect(new URL(getDashboardPath(user.roles[0]), req.url));
  }

  // Protected pages and APIs require a session
  if ((isDashboard || isProtectedApi) && !user) {
    if (isProtectedApi) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Dashboard route must match an allowed role
  if (isDashboard && user) {
    const pathRole = pathname.split("/")[2] ?? "";
    const roles = user.roles;
    const isSuper = roles.includes("admin") || roles.includes("developer");

    if (
      pathRole &&
      pathRole !== "" &&
      !roles.includes(pathRole as UserRole) &&
      !(isSuper && ["admin", "developer"].includes(pathRole))
    ) {
      return NextResponse.redirect(new URL(getDashboardPath(roles[0]), req.url));
    }
  }

  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.).*)"],
};
