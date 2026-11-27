// =====================================
// D:\aruna\apps\web\middleware.ts
// =====================================

import {
  NextResponse,
} from "next/server";

import type {
  NextRequest,
} from "next/server";


// ============================================================
// MIDDLEWARE
//
// Authentication ADMIN dilakukan oleh:
//
// apps/web/app/admin/adminGuard.tsx
//
// Karena SUPER_ADMIN login melalui:
//
// POST /api/auth/user/login
//
// maka session yang digunakan adalah:
//
// jwt-user
//
// AdminGuard memvalidasi melalui:
//
// GET /api/auth/user/me
//
// Middleware hanya mengizinkan route lewat.
// ============================================================

export function middleware(
  req: NextRequest,
) {
  const path =
    req.nextUrl.pathname;


  // ============================================================
  // ADMIN
  //
  // /admin
  // /admin/dashboard
  // /admin/users
  // dst.
  //
  // Authentication diperiksa oleh AdminGuard.
  // ============================================================

  if (
    path === "/admin" ||
    path.startsWith("/admin/")
  ) {
    return NextResponse.next();
  }


  // ============================================================
  // DASHBOARD
  // ============================================================

  if (
    path === "/dashboard" ||
    path.startsWith("/dashboard/")
  ) {
    return NextResponse.next();
  }


  // ============================================================
  // USER
  // ============================================================

  if (
    path === "/user" ||
    path.startsWith("/user/")
  ) {
    return NextResponse.next();
  }


  // ============================================================
  // SETUP AWAL
  // ============================================================

  if (
    path === "/setup-awal" ||
    path.startsWith("/setup-awal/")
  ) {
    return NextResponse.next();
  }


  // ============================================================
  // PUBLIC
  // ============================================================

  return NextResponse.next();
}


// ============================================================
// MATCHER
// ============================================================

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/user/:path*",
    "/setup-awal/:path*",
  ],
};