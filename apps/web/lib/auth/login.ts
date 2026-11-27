//======================================
// apps/web/lib/auth/login.ts
//======================================

import type { AuthUser } from "@/types/auth";

const USER_TOKEN_KEY = "user_token";

/**
 * ======================================
 * ROLE HELPERS
 * ======================================
 */

export function hasRole(
  user: AuthUser | null | undefined,
  role: string,
): boolean {
  if (!user || !role) {
    return false;
  }

  const normalizedRole =
    role.trim().toLowerCase();

  // Primary role
  if (
    typeof user.role === "string" &&
    user.role.trim().toLowerCase() ===
      normalizedRole
  ) {
    return true;
  }

  // Roles[]
  return (
    user.roles?.some(
      (item) =>
        item.name?.trim().toLowerCase() ===
        normalizedRole,
    ) ?? false
  );
}

export function hasRoleInScope(
  user: AuthUser | null | undefined,
  role: string,
  scope: string,
): boolean {
  if (!user || !role || !scope) return false;

  const normalizedRole = role.trim().toLowerCase();
  const normalizedScope = scope.trim().toLowerCase();
  const hasMatchingRole = user.roles?.some(
    (item) =>
      item.name?.trim().toLowerCase() === normalizedRole &&
      item.scope?.trim().toLowerCase() === normalizedScope,
  ) ?? false;

  return hasMatchingRole || (
    user.role?.trim().toLowerCase() === normalizedRole &&
    user.scope?.trim().toLowerCase() === normalizedScope
  );
}

/**
 * ======================================
 * SCOPE HELPERS
 * ======================================
 */

export function hasScope(
  user: AuthUser | null | undefined,
  scope: string,
): boolean {
  if (!user || !scope) {
    return false;
  }

  const normalizedScope =
    scope.trim().toLowerCase();

  // Primary scope
  if (
    typeof user.scope === "string" &&
    user.scope.trim().toLowerCase() ===
      normalizedScope
  ) {
    return true;
  }

  // Fallback: cek scope dari roles[]
  return (
    user.roles?.some(
      (item) =>
        item.scope?.trim().toLowerCase() ===
        normalizedScope,
    ) ?? false
  );
}

/**
 * ======================================
 * USER TOKEN
 * ======================================
 */

export function saveUserToken(
  token: string,
): void {
  if (
    typeof window === "undefined"
  ) {
    return;
  }

  localStorage.setItem(
    USER_TOKEN_KEY,
    token,
  );
}

export function getUserToken(): string | null {
  if (
    typeof window === "undefined"
  ) {
    return null;
  }

  return localStorage.getItem(
    USER_TOKEN_KEY,
  );
}

export function clearUserToken(): void {
  if (
    typeof window === "undefined"
  ) {
    return;
  }

  localStorage.removeItem(
    USER_TOKEN_KEY,
  );
}

/**
 * ======================================
 * COMPANY SETUP REDIRECT
 * ======================================
 */

function getCompanyRedirect(
  user: AuthUser,
): string {
  // Menunggu approval
  if (
    user.status_setup ===
    "waiting_approval"
  ) {
    return "/setup-awal/waiting-approval";
  }

  // Belum mulai setup company
  if (
    !user.status_setup ||
    user.status_setup === "draft"
  ) {
    return "/setup-awal/step1-company";
  }

  // Menunggu pembayaran
  if (
    user.status_setup ===
      "waiting_payment" &&
    user.has_paid !== true
  ) {
    return "/setup-awal/payment/method";
  }

  // Company belum disetujui
  if (
    user.is_approved !== true
  ) {
    return "/setup-awal/waiting-approval";
  }

  // Company siap digunakan
  return "/dashboard";
}

/**
 * ======================================
 * LOGIN REDIRECT
 *
 * Routing utama berdasarkan SCOPE.
 *
 * system  → /admin
 * company → /dashboard
 * tenant  → /dashboard
 * public  → /products
 * ======================================
 */

export function getLoginRedirect(
  user: AuthUser,
): string {
  if (!user) {
    return "/login";
  }

  const scope =
    user.scope
      ?.trim()
      .toLowerCase();

  // ====================================
  // SYSTEM
  //
  // SUPER_ADMIN
  // DEVELOPER
  // ====================================

  if (scope === "system") {
    return "/admin";
  }

  // Staff memakai portal Employee sebagai konteks awal. Akun OWNER tetap
  // membuka dashboard Company meskipun juga memiliki role STAFF.
  const isCompanyOwner = hasRoleInScope(user, "owner", "company");
  if (hasRoleInScope(user, "staff", "company") && !isCompanyOwner) {
    return "/dashboard/employee";
  }

  // ====================================
  // COMPANY
  //
  // OWNER
  // Custom Company Role
  //
  // Semua ditentukan oleh scope.
  // ====================================

  if (scope === "company") {
    // OWNER → dashboard perusahaan
    if (hasRole(user, "OWNER")) {
      return getCompanyRedirect(user);
    }

    // Custom employee role milik OWNER
    return "/dashboard";
  }

  // ====================================
  // TENANT
  //
  // SELLER
  // Role tenant lainnya
  // ====================================

  if (scope === "tenant") {
    const tenantId =
      user.tenant_id ||
      user.tenantId;

    if (tenantId) {
      return `/dashboard/${tenantId}`;
    }

    return "/setup-awal/tenant-select";
  }
  // ====================================
  // PUBLIC
  //
  // BUYER
  // ====================================

  if (scope === "public") {
    return "/products";
  }

  // ====================================
  // FALLBACK
  // ====================================

  return "/products";
}
