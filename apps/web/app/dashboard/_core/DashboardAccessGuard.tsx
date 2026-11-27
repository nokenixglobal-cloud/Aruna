//=====================================================
//apps\web\app\dashboard\_core\DashboardAccessGuard.tsx
//=====================================================
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import axios from "@/lib/axios";

import { useDashboard } from "./useDashboard";
import { getIdentityRedirect } from "@/lib/auth/identity-readiness";
import {
  hasCompanyWorkspaceAccess,
  isCompanyOwnerUser,
  isCompanyStaffUser,
} from "./dashboard-access";

function isUuid(value: string | null): value is string {
  return Boolean(
    value &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value),
  );
}

export default function DashboardAccessGuard({
  children,
  isEmployeeDashboard,
}: {
  children: React.ReactNode;
  isEmployeeDashboard: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { loading, user, sidebarMenus, units, tenant, tenantMenus } = useDashboard();
  const isRestrictedStaff = isCompanyStaffUser(user) && !isCompanyOwnerUser(user);
  const hasCompanyAccess = hasCompanyWorkspaceAccess(sidebarMenus);
  const routeSegment = isEmployeeDashboard
    ? null
    : pathname.match(/^\/dashboard\/([^/]+)(?:\/|$)/i)?.[1] ?? null;
  // Company menu routes such as /dashboard/company-profile are static paths.
  // Only UUID segments represent tenant or unit dashboard contexts.
  const contextUuid = isUuid(routeSegment) ? routeSegment : null;
  const isStaticDashboardPath = Boolean(routeSegment && !contextUuid && !isEmployeeDashboard);
  const tenantId = String(tenant?.id ?? user?.tenant_id ?? user?.tenant?.id ?? "");
  const isTenantContext = Boolean(
    contextUuid && tenantId && contextUuid.toLowerCase() === tenantId.toLowerCase(),
  );
  const hasTenantScope = String(user?.scope ?? "").trim().toLowerCase() === "tenant"
    || Boolean(user?.roles?.some((role: any) => String(role?.scope ?? role?.scope_code ?? "").trim().toLowerCase() === "tenant"));
  const tenantPath = pathname.replace(/\/+$/, "") || "/";
  const tenantMenuExactRoutes: string[] = [];
  const tenantMenuLeafRoutes: string[] = [];
  const tenantMenuBlockedRoutes: string[] = [];
  const collectTenantRoutes = (items: typeof tenantMenus) => {
    for (const item of items) {
      const route = String(item?.route ?? "").trim();
      if (route) {
        const normalizedRoute = route.replaceAll(":contextUuid", tenantId).replace(/\/+$/, "") || "/";
        if (item.children?.length) tenantMenuExactRoutes.push(normalizedRoute);
        else tenantMenuLeafRoutes.push(normalizedRoute);
      }
      for (const blockedRoute of item.unconfigured_child_routes ?? []) {
        const normalizedBlockedRoute = String(blockedRoute).trim()
          .replaceAll(":contextUuid", tenantId)
          .replace(/\/+$/, "") || "/";
        tenantMenuBlockedRoutes.push(normalizedBlockedRoute);
      }
      if (Array.isArray(item?.children)) collectTenantRoutes(item.children);
    }
  };
  collectTenantRoutes(tenantMenus);
  const tenantHome = tenantId ? `/dashboard/${tenantId}` : "";
  const isTenantHome = Boolean(tenantHome && tenantPath === tenantHome);
  const isDisabledTenantMenuRoute = tenantMenuBlockedRoutes.some(
    (route) => tenantPath === route || tenantPath.startsWith(`${route}/`),
  );
  const hasTenantMenuAccess = !isDisabledTenantMenuRoute && (
    isTenantHome
      || tenantMenuExactRoutes.includes(tenantPath)
      || tenantMenuLeafRoutes.some(
        (route) => tenantPath === route || tenantPath.startsWith(`${route}/`),
      )
  );
  const hasBusinessScope = String(user?.scope ?? "").trim().toLowerCase() === "company"
    || Boolean(user?.roles?.some((role: any) => String(role?.scope ?? role?.scope_code ?? "").trim().toLowerCase() === "company"));
  const [companyRouteCheck, setCompanyRouteCheck] = useState<{
    path: string;
    status: "checking" | "ready" | "error";
    isCompanyMenuRoute: boolean;
    allowed: boolean;
  } | null>(null);

  useEffect(() => {
    if (loading || !user || !hasBusinessScope || !isStaticDashboardPath) {
      setCompanyRouteCheck(null);
      return;
    }

    let cancelled = false;
    setCompanyRouteCheck({
      path: pathname,
      status: "checking",
      isCompanyMenuRoute: false,
      allowed: false,
    });

    axios.get("/menus/company-route-access", { params: { route: pathname } })
      .then((response) => response.data?.data ?? response.data)
      .then((result) => {
        if (cancelled) return;
        if (typeof result?.isCompanyMenuRoute !== "boolean" || typeof result?.allowed !== "boolean") {
          throw new Error("Respons pemeriksaan akses menu tidak valid.");
        }
        setCompanyRouteCheck({
          path: pathname,
          status: "ready",
          isCompanyMenuRoute: result.isCompanyMenuRoute,
          allowed: result.allowed,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setCompanyRouteCheck({
          path: pathname,
          status: "error",
          isCompanyMenuRoute: true,
          allowed: false,
        });
      });

    return () => { cancelled = true; };
  }, [hasBusinessScope, isStaticDashboardPath, loading, pathname, user]);

  const currentCompanyRouteCheck = companyRouteCheck?.path === pathname
    ? companyRouteCheck
    : null;
  const isDisabledCompanyMenuRoute = Boolean(
    currentCompanyRouteCheck?.status === "ready"
      && !currentCompanyRouteCheck.allowed,
  );
  const hasActiveUnitAccess = contextUuid
    ? units.some((unit) => String(unit.id).toLowerCase() === contextUuid.toLowerCase())
    : false;
  const isUnauthorizedContext = Boolean(
    contextUuid && user && !isTenantContext && !hasActiveUnitAccess,
  );
  // Unit-only STAFF may enter the Company dashboard home and the specific
  // Unit dashboard granted to them. They must not inherit access to arbitrary
  // Unit contexts or Company modules from that Unit grant.
  const hasWorkspaceAccess = contextUuid
    ? hasActiveUnitAccess
    : hasCompanyAccess || (pathname === "/dashboard" && units.length > 0);
  const [identityCheckComplete, setIdentityCheckComplete] = useState(false);
  const [checkedIdentityUserId, setCheckedIdentityUserId] = useState<string | null>(null);
  useEffect(() => {
    if (loading || !user || !hasBusinessScope) {
      setIdentityCheckComplete(true);
      return;
    }
    const userId = String(user.id || "");
    if (userId && checkedIdentityUserId === userId) {
      setIdentityCheckComplete(true);
      return;
    }
    let cancelled = false;
    setIdentityCheckComplete(false);
    const checkIdentity = async () => {
      try {
        const redirect = await getIdentityRedirect(pathname);
        if (cancelled) return;
        if (redirect) {
          router.replace(redirect);
          return;
        }
        if (userId) setCheckedIdentityUserId(userId);
        setIdentityCheckComplete(true);
      } catch {
        if (!cancelled) router.replace("/profile/data-diri");
      }
    };
    void checkIdentity();
    return () => { cancelled = true; };
  }, [checkedIdentityUserId, hasBusinessScope, loading, pathname, router, user?.id]);

  useEffect(() => {
    if (loading || isEmployeeDashboard || !isRestrictedStaff || hasWorkspaceAccess) return;
    router.replace("/dashboard/employee");
  }, [hasWorkspaceAccess, isEmployeeDashboard, isRestrictedStaff, loading, router]);

  if (loading && (contextUuid || isStaticDashboardPath)) {
    return (
      <div role="status" className="flex min-h-[60vh] items-center justify-center px-6 text-center text-sm text-[var(--text-soft)]">
        Memeriksa akses menu…
      </div>
    );
  }

  if (!loading && user && hasBusinessScope && isStaticDashboardPath
    && (!currentCompanyRouteCheck || currentCompanyRouteCheck.status === "checking")) {
    return (
      <div role="status" className="flex min-h-[60vh] items-center justify-center px-6 text-center text-sm text-[var(--text-soft)]">
        Memeriksa konfigurasi akses menu perusahaan…
      </div>
    );
  }

  if (!loading && user && hasBusinessScope && currentCompanyRouteCheck?.status === "error") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 py-10 sm:px-6">
        <section role="alert" className="w-full max-w-lg rounded-2xl border border-[var(--danger)]/30 bg-[var(--card)] p-6 text-center shadow-lg">
          <h1 className="text-lg font-semibold text-[var(--fg)]">Akses menu belum dapat diverifikasi</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">Halaman tidak ditampilkan karena konfigurasi akses menu perusahaan belum berhasil diperiksa. Muat ulang halaman atau hubungi administrator.</p>
          <button type="button" onClick={() => router.replace("/dashboard")} className="mt-5 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90">
            Kembali ke dashboard perusahaan
          </button>
        </section>
      </div>
    );
  }

  if (!loading && (isUnauthorizedContext || (isTenantContext && !hasTenantMenuAccess) || isDisabledCompanyMenuRoute)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 py-10 sm:px-6">
        <section role="alert" className="w-full max-w-lg rounded-2xl border border-[var(--danger)]/30 bg-[var(--card)] p-6 text-center shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--danger)]/10 text-xl font-bold text-[var(--danger)]" aria-hidden="true">!</div>
          <h1 className="mt-4 text-lg font-semibold text-[var(--fg)]">Akses menu ditolak</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">
            {isDisabledCompanyMenuRoute
              ? "Menu ini tidak diaktifkan melalui konfigurasi Company Type atau add-on perusahaan Anda. Akses langsung melalui alamat browser juga dibatasi. Hubungi administrator perusahaan jika Anda memerlukan akses."
              : isTenantContext || hasTenantScope
                ? "Menu atau submenu ini tidak diaktifkan untuk Tenant Anda. Akses langsung melalui alamat browser juga dibatasi. Hubungi administrator Tenant jika Anda memerlukan akses."
                : "Tenant atau Unit pada alamat ini tidak termasuk dalam akses akun Anda. Akses langsung melalui alamat browser dibatasi."}
          </p>
          <button
            type="button"
            onClick={() => router.replace(isDisabledCompanyMenuRoute ? "/dashboard" : hasTenantScope && tenantHome ? tenantHome : "/dashboard")}
            className="mt-5 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            {isDisabledCompanyMenuRoute ? "Kembali ke dashboard perusahaan" : "Kembali ke dashboard Tenant"}
          </button>
        </section>
      </div>
    );
  }

  if (!loading && !isEmployeeDashboard && isRestrictedStaff && !hasWorkspaceAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 text-center text-sm text-[var(--text-soft)]">
        Akses dashboard perusahaan belum diberikan. Mengarahkan ke ruang kerja Employee…
      </div>
    );
  }

  if (!loading && user && hasBusinessScope && !identityCheckComplete) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 text-center text-sm text-[var(--text-soft)]">
        Memeriksa biodata dan dokumen identitas…
      </div>
    );
  }

  return children;
}
