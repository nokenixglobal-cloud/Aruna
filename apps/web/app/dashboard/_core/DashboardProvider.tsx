//======================================================
// apps/web/app/dashboard/_core/DashboardProvider.tsx
//======================================================

"use client";

import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

import { useDashboardMode } from "./DashboardModeContext";

import {
  DashboardContext,
  type ToastState,
  type ToastType,
} from "./DashboardContext";

import { usePathname } from "next/navigation";

import {
  loadInitialDashboard,
  loadActiveDashboard,
  loadTenantDashboard,
} from "./dashboard.service";

import type {
  DashboardMenu,
  DashboardUnit,
  DashboardUser,
  DashboardCompany,
  DashboardBusinessSector,
  DashboardTenant,
} from "./types";

function isUuid(
  value?: string | null,
) {
  if (!value) {
    return false;
  }

  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export default function DashboardProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  /* =====================================================
     STATE
  ===================================================== */

  const pathname = usePathname();

  const {
    isAdminMode,
  } = useDashboardMode();

  const [loading, setLoading] =
    useState(true);

  const [user, setUser] =
    useState<DashboardUser | null>(
      null,
    );

  const [company, setCompany] =
    useState<DashboardCompany | null>(
      null,
    );

  const [tenant, setTenant] =
    useState<DashboardTenant | null>(
      null,
    );

  const [tenantMenus, setTenantMenus] =
    useState<DashboardMenu[]>([]);

  const [units, setUnits] =
    useState<DashboardUnit[]>([]);

  const [activeUnit, setActiveUnit] =
    useState<DashboardUnit | null>(
      null,
    );

  const [businessFields, setBusinessFields] =
    useState<DashboardBusinessSector[]>(
      [],
    );

  /* =====================================================
     COMPANY SIDEBAR MENUS

     Hanya menu milik company.

     Contoh:
     - Dashboard
     - Aset & Fasilitas
     - Keuangan
     - Laporan
     - Company Profile
     - Pengaturan

     Feature unit TIDAK disimpan di sini.
  ===================================================== */

  const [sidebarMenus, setSidebarMenus] =
    useState<DashboardMenu[]>([]);

  /* =====================================================
     ACTIVE UNIT MENUS

     Menu/feature dari unit aktif.

     Contoh:

     Indomega Cafe
     ├── Feature A
     └── Feature B

     Digunakan oleh SUBHEADER.
  ===================================================== */

  const [activeMenus, setActiveMenus] =
    useState<DashboardMenu[]>([]);

  /* =====================================================
     TOAST
  ===================================================== */

  const [toast, setToast] =
    useState<ToastState>(null);

  /* =====================================================
     ACTIVE UNIT FROM URL
  ===================================================== */
const activeUnitUuid = useMemo(() => {
  // Wait for the authenticated user before deciding whether the context UUID
  // belongs to a tenant or to a company unit.
  if (!user) {
    return null;
  }

  const match = pathname.match(
    /^\/dashboard\/([^/]+)/,
  );

  const segment =
    match?.[1] ?? null;

  if (!isUuid(segment)) {
    return null;
  }

  const tenantId = String(user?.tenant_id ?? user?.tenant?.id ?? "");
  if (tenantId && tenantId === segment) {
    return null;
  }

  return segment;
}, [
  pathname,
  user,
]);


  /* =====================================================
     TENANT FROM URL
  ===================================================== */
  const activeTenantUuid = useMemo(() => {
    if (!user) {
      return null;
    }

    const match = pathname.match(
      /^\/dashboard\/([^/]+)/,
    );

    const segment =
      match?.[1] ?? null;

    if (!isUuid(segment)) {
      return null;
    }

    const tenantId = String(user?.tenant_id ?? user?.tenant?.id ?? "");
    if (tenantId && tenantId === segment) {
      return segment;
    }

    return null;
  }, [
    pathname,
    user,
  ]);
  /* =====================================================
     MASTER MODULE FROM URL

     Contoh:
     /dashboard/master/jasa-produksi
  ===================================================== */

  const activeMasterModule = useMemo(() => {
    const match = pathname.match(
      /^\/dashboard\/master\/([^/]+)/,
    );

    return match?.[1] ?? null;
  }, [pathname]);

  /* =====================================================
     LOAD ACTIVE UNIT
  ===================================================== */

  const refreshMenus =
    useCallback(
      async (
        unitUuid: string,
      ) => {
        if (!unitUuid) {
          setActiveUnit(null);
          setActiveMenus([]);
          return;
        }

        const data =
          await loadActiveDashboard(
            unitUuid,
          );

        /* =================================================
           UNIT AKTIF
        ================================================= */

        setActiveUnit(
          data.unit,
        );

        /* =================================================
           FEATURE UNIT AKTIF

           TIDAK masuk sidebar utama.
           Digunakan subheader.
        ================================================= */

        setActiveMenus(
          Array.isArray(
            data.activeMenus,
          )
            ? data.activeMenus
            : [],
        );
      },
      [],
    );

  /* =====================================================
     LOAD DASHBOARD

     Yang diambil:
     - User
     - Company
     - Units
     - Company Sidebar Menus
     - Business Fields
  ===================================================== */

  const refreshDashboard =
    useCallback(
      async () => {
        if (
          isAdminMode === null
        ) {
          return;
        }

        setLoading(true);

        try {
          const initial =
            await loadInitialDashboard(
              isAdminMode,
            );

          setUser(
            initial.user,
          );

          setCompany(
            initial.company,
          );

          /* =================================================
            TENANT

            Menu Tenant tidak menggunakan sidebar company.
            Diambil dari konfigurasi Tenant.
          ================================================= */

          const tenantId = String(
            initial.user?.tenant?.id ?? initial.user?.tenant_id ?? "",
          ).trim();
          if (tenantId) {
            setTenant({
              id: tenantId,
              name: String(initial.user?.tenant?.name ?? initial.user?.tenant?.nama ?? "Tenant"),
              slug: initial.user?.tenant?.slug,
              logo: initial.user?.tenant?.logo ?? initial.user?.tenant?.logo_url ?? null,
            });

            const tenantData = await loadTenantDashboard(tenantId);

            setTenantMenus(
              Array.isArray(
                tenantData.tenantMenus,
              )
                ? tenantData.tenantMenus
                : [],
            );
          } else {
            setTenant(null);
            setTenantMenus([]);
          }

          setUnits(
            Array.isArray(
              initial.units,
            )
              ? initial.units
              : [],
          );

          /* =================================================
             BUSINESS FIELDS

             Tetap disimpan untuk kebutuhan
             Admin / master.

             Bukan sumber nama unit sidebar tenant.
          ================================================= */

          setBusinessFields(
            Array.isArray(
              initial.businessFields,
            )
              ? initial.businessFields
              : [],
          );

          /* =================================================
             HANYA COMPANY MENUS
          ================================================= */

          setSidebarMenus(
            Array.isArray(
              initial.sidebarMenus,
            )
              ? initial.sidebarMenus
              : [],
          );

        } finally {
          setLoading(false);
        }
      },
      [isAdminMode],
    );

  /* =====================================================
     TOAST ACTIONS
  ===================================================== */

  const showToast =
    useCallback(
      (
        message: string,
        type: ToastType,
      ) => {
        setToast({
          message,
          type,
        });
      },
      [],
    );

  const hideToast =
    useCallback(() => {
      setToast(null);
    }, []);

  /* =====================================================
     INITIAL LOAD
  ===================================================== */

  useEffect(() => {
    if (
      isAdminMode === null
    ) {
      return;
    }

    refreshDashboard();
  }, [
    isAdminMode,
    refreshDashboard,
  ]);

  /* =====================================================
     URL CHANGED
  ===================================================== */

  useEffect(() => {
    /* ===================================================
       TENANT / ACTIVE UNIT

       Contoh:
       /dashboard/uuid-unit

       Maka:

       GET /menus/sidebar/:unitUuid

       Result:
       - unit
       - activeMenus

       activeMenus = feature unit aktif
    =================================================== */

    if (activeTenantUuid) {
      setActiveUnit(null);
      setActiveMenus([]);
      return;
    }

    if (activeUnitUuid) {
      refreshMenus(
        activeUnitUuid,
      );
      return;
    }

    /* ===================================================
       MASTER

       Contoh:
       /dashboard/master/jasa-produksi
    =================================================== */

    if (
      activeMasterModule
    ) {
      setActiveUnit(null);

      /* =================================================
         Master tetap menggunakan
         sidebarMenus yang sudah di-load
         dari DB.
      ================================================= */

      setActiveMenus(
        sidebarMenus.filter(
          (menu) =>
            menu.module
              ?.toLowerCase() ===
            activeMasterModule
              .toLowerCase(),
        ),
      );

      return;
    }

    /* ===================================================
       ROOT DASHBOARD
    =================================================== */

    setActiveUnit(null);

    setActiveMenus([]);
  }, [
    activeTenantUuid,
    activeUnitUuid,
    activeMasterModule,
    sidebarMenus,
    refreshMenus,
  ]);

  /* =====================================================
     PROVIDER
  ===================================================== */

  return (
    <DashboardContext.Provider
      value={{
        loading,
        isAdminMode,
        user,
        company,
        tenant,        
        units,
        businessFields,
        activeUnit,
        sidebarMenus,
        tenantMenus,
        activeMenus,

        setActiveUnit,
        refreshMenus,
        refreshDashboard,

        showToast,
        hideToast,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}
