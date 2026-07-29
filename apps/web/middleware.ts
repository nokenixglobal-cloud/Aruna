// =====================================
// D:\aruna\apps\web\middleware.ts
// =====================================

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export async function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const path = url.pathname;
  const cookieHeader = req.headers.get("cookie") || "";

  // =========================
  // ADMIN ROUTE
  // =========================
  if (path.startsWith("/admin")) {
    const token = cookieHeader.match(/admin_token=([^;]+)/)?.[1] || null;

    if (!token) {
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }

    const res = await fetch(`${API_URL}/auth/admin/me`, {
      method: "GET",
      headers: { cookie: cookieHeader },
    }).catch(() => null);

    if (!res || !res.ok) {
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }

    const data = await res.json().catch(() => null);

    if (!data?.user || data.user.scope !== "system") {
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  }

  // =========================
  // USER ROUTE
  // =========================
  if (
    path.startsWith("/user") &&
    !path.startsWith("/user/setup-awal")
  ) {

    const token =
      cookieHeader.match(/jwt-user=([^;]+)/)?.[1] || null;


    if (!token) {
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
      JANGAN sentuh:
      - /_next
      - /assets
      - /favicon.ico
      - file static (.png, .jpg, .css, .js, dll)
    */
    "/admin/:path*",
    "/user/:path*",
  ],
};
