//======================
// apps\web\lib\axios.ts
//======================

import axios from "axios";

const instance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true, // 🔐 WAJIB untuk admin (cookie)
});

// ------------------------------------------------------------------
// REQUEST INTERCEPTOR
// ------------------------------------------------------------------
instance.interceptors.request.use((config) => {
  // SSR safety
  if (typeof window === "undefined") return config;

  const url = config.url || "";

  /**
   * ============================================================
   * 🔐 ADMIN AUTH (COOKIE ONLY)
   * ============================================================
   * Endpoint ADMIN TIDAK BOLEH pakai Authorization Bearer
   * - /auth/admin/*
   * - /documents/templates/*
   */
  if (
    url.startsWith("/auth/admin") ||
    url.startsWith("/documents/templates")
  ) {
    delete config.headers?.Authorization;
    return config;
  }

  /**
   * ============================================================
   * 👤 USER / TENANT AUTH (BEARER TOKEN)
   * ============================================================
   * Endpoint USER memakai user_token (access_token untuk sesi lama)
   * - /documents/system/*
   * - endpoint user lainnya
   */
  // Login user menyimpan token pada `user_token`.
  // `access_token` tetap menjadi fallback untuk sesi lama/halaman legacy.
  const token =
    localStorage.getItem("user_token") ||
    localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default instance;
