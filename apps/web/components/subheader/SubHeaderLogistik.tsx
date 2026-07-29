//=========================================================================
// D:\aruna\apps\web\components\subheader\SubHeaderLogistik.tsx
//=========================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDashboardMode } from "@/app/dashboard/DashboardModeContext";
import axios from "@/lib/axios";

type MenuItem = {
  id: string;
  label: string;
  route: string;
  parent_id?: string | null;
  key: string;
  module?: string;
  order_number?: number;
  children?: MenuItem[];
  level?: number;
};

export default function SubHeaderLogistik() {
  const pathname = usePathname();
  const { isAdminMode = false } = useDashboardMode() ?? {};

  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [ready, setReady] = useState(false);

  const [unitIdentity, setUnitIdentity] = useState<{
    name?: string;
    logo_url?: string | null;
  } | null>(null);

  /* ================= GET UNIT ID ================= */

  useEffect(() => {
    const parts = pathname.split("/");

    const unitId =
      parts[1] === "dashboard" &&
      parts[2] &&
      parts[2] !== "master"
        ? parts[2]
        : null;

    setActiveUnitId(unitId);

    if (!unitId || isAdminMode) {
      setReady(true);
      return;
    }

    axios
      .get(`/units/${unitId}/identity`)
      .then((res) => {
        setUnitIdentity(res.data?.data ?? res.data);
        setReady(true);
      })
      .catch(() => {
        setUnitIdentity(null);
        setReady(true);
      });
  }, [pathname, isAdminMode]);

  /* ================= ROOT ================= */

  const ROOT = useMemo(() => {
    if (isAdminMode) return "/dashboard/master/logistik";
    if (!activeUnitId) return null;
    return `/dashboard/${activeUnitId}/logistik`;
  }, [isAdminMode, activeUnitId]);

  /* ================= FETCH MENUS ================= */

  useEffect(() => {
    if (!ROOT) return;

    axios
      .get("/menus/sidebar")
      .then((res) => {
        const data = res.data?.data ?? res.data;

        // 🔥 Ambil root Logistik (level 0)
        const logistikRoot = data.find(
          (m: any) => m.key === "logistik" && m.level === 0
        );

        // 🔥 Ambil children langsung
        setMenus(logistikRoot?.children ?? []);
        setReady(true);
      })
      .catch(() => {
        setMenus([]);
        setReady(true);
      });
  }, [ROOT]);

  /* ================= SORT SUBMENU ================= */

  const submenu = useMemo(() => {
    return [...menus].sort(
      (a, b) => (a.order_number ?? 0) - (b.order_number ?? 0)
    );
  }, [menus]);

  if (!ready || !ROOT) return null;

  /* ================= BRAND ================= */

  const logoSrc = isAdminMode
    ? "/unit-usaha/logo-app.png"
    : unitIdentity?.logo_url || "/unit-usaha/logo-app.png";

  const title = isAdminMode
    ? "Logistik & Transportasi"
    : unitIdentity?.name ?? "Unit Usaha";

  const isRootActive = pathname === ROOT;

  /* ================= RENDER ================= */

  return (
    <div className="fixed left-0 right-0 top-[48px] z-30 bg-white dark:bg-[#020617] border-b border-gray-200/60 dark:border-gray-700/60 flex items-center py-2">
      <div className="flex items-center gap-6 px-8 overflow-x-auto w-full min-w-max">

        {/* BRAND */}
        <div className="flex items-center gap-3 pr-6 border-r border-gray-200/60 dark:border-gray-700/60 flex-shrink-0">
          <img
            src={logoSrc}
            alt="Logo"
            draggable={false}
            style={{ width: 32, height: 32, objectFit: "contain" }}
            onError={(e) =>
              (e.currentTarget.src = "/unit-usaha/logo-app.png")
            }
          />

          <Link
            href={ROOT}
            className={`text-base font-semibold whitespace-nowrap transition-colors ${
              isRootActive
                ? "text-turquoise"
                : "text-gray-700 dark:text-gray-300 hover:text-turquoise"
            }`}
          >
            {title}
          </Link>
        </div>

        {/* SUBMENU */}
        <div className="flex items-center gap-4">
          {submenu.map((m) => {
            const href = isAdminMode
              ? m.route
              : m.route.replace(
                  ":unitId",
                  activeUnitId ?? ""
                );

            const active =
              pathname === href ||
              pathname.startsWith(`${href}/`);

            return (
              <Link
                key={m.id}
                href={href}
                className={`text-sm pb-2 whitespace-nowrap transition-colors ${
                  active
                    ? "text-turquoise font-semibold"
                    : "text-gray-700 dark:text-gray-300 hover:text-turquoise"
                }`}
              >
                {m.label}
              </Link>
            );
          })}
        </div>

      </div>
    </div>
  );
}