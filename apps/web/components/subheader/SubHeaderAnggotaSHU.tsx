//=================================================================
// D:\aruna\apps\web\components\subheader\SubHeaderAnggotaSHU.tsx
//=================================================================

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
};

type Company = {
  company_name?: string;
  company_logo?: string | null;
};

export default function SubHeaderAnggotaSHU() {
  const pathname = usePathname();
  const { isAdminMode } = useDashboardMode();

  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [ready, setReady] = useState(false);

  /* ================= FETCH COMPANY (USER MODE) ================= */

  useEffect(() => {
    if (isAdminMode) {
      setReady(true);
      return;
    }

    axios
      .get("/auth/user/me")
      .then((res) => {
        const data = res.data?.data ?? res.data;
        setCompany(data.company ?? data.user?.company ?? null);
        setReady(true);
      })
      .catch(() => {
        setCompany(null);
        setReady(true);
      });
  }, [isAdminMode]);

  /* ================= FETCH MENUS FROM CORE.MENUS ================= */

  useEffect(() => {
    axios
      .get("/menus/sidebar")
      .then((res) => {
        const data = res.data?.data ?? res.data;

        const anggotaMenu = data.find(
          (m: any) => m.module === "anggota-shu"
        );

        setMenus(anggotaMenu?.children || []);
      })
      .catch(() => {
        setMenus([]);
      });
  }, []);

  /* ================= FILTER SUBMENU ================= */

const submenu = useMemo(() => {
  return [...menus].sort(
    (a, b) => (a.order_number ?? 0) - (b.order_number ?? 0)
  );
}, [menus]);

  if (!ready) return null;

  /* ================= BRAND ================= */

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  const BASE_URL = API.replace("/api", "");

  const logoSrc = isAdminMode
    ? "/company/logo-app.png"
    : company?.company_logo
    ? `${BASE_URL}/uploads/company-logo/${company.company_logo}`
    : "/company/logo-app.png";

  const ROOT = "/dashboard/anggota-shu";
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
              (e.currentTarget.src = "/company/logo-app.png")
            }
          />

          <Link
            href={ROOT}
            className={`text-base font-semibold whitespace-nowrap ${
              isRootActive
                ? "text-turquoise"
                : "text-gray-700 dark:text-gray-300 hover:text-turquoise"
            }`}
          >
            Anggota & SHU
          </Link>
        </div>

        {/* SUBMENU */}
        <div className="flex items-center gap-4">
          {submenu.map((m) => {
            const active =
              pathname === m.route ||
              pathname.startsWith(`${m.route}/`);

            return (
              <Link
                key={m.id}
                href={m.route}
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