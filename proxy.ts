import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protéger uniquement les pages /admin (pas les API)
  if (pathname.startsWith("/admin")) {
    const authCookie = request.cookies.get("admin_auth")?.value;

    if (authCookie !== "authenticated") {
      // Rediriger vers la page de login admin
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};