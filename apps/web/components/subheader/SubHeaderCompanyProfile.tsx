//===================================================================
// D:\aruna\apps\web\components\subheader\SubHeaderCompanyProfile.tsx
//===================================================================

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDashboardMode } from "@/app/dashboard/DashboardModeContext";

type Company = {
  id: number;
  company_name?: string;
  company_logo?: string | null;
  company_type?: string;
};

const ROOT = "/dashboard/company-profile";

export default function SubHeaderCompanyProfile() {
  const pathname = usePathname();
  const { isAdminMode } = useDashboardMode();

  const [menu, setMenu] = useState<any[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [ready, setReady] = useState(false);

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  const BASE_URL = API.replace("/api", "");

  /* =====================================================
     FETCH MENU + COMPANY
  ===================================================== */

  useEffect(() => {
    Promise.all([
      fetch(`${API}/menus/sidebar`, {
        credentials: "include",
        cache: "no-store",
      }).then((r) => r.json()),

      !isAdminMode
        ? fetch(`${API}/auth/user/me`, {
            credentials: "include",
            cache: "no-store",
          }).then((r) => r.json())
        : Promise.resolve(null),
    ])
      .then(([menuRes, userRes]) => {
        const data = menuRes?.data ?? menuRes;

        // cari parent "company-profile"
        const companyMenu = data?.find(
          (m: any) => m.key === "company-profile"
        );

        setMenu(companyMenu?.children || []);

        if (!isAdminMode && userRes) {
          const u = userRes?.user ?? userRes;
          setCompany(u.company ?? null);
        }

        setReady(true);
      })
      .catch(() => {
        setMenu([]);
        setCompany(null);
        setReady(true);
      });
  }, [isAdminMode]);

  if (!ready) return null;

  const logoSrc = isAdminMode
    ? "/company/logo-app.png"
    : company?.company_logo
    ? `${BASE_URL}/uploads/company-logo/${company.company_logo}`
    : "/company/logo-app.png";

  const title = isAdminMode
    ? "Company Profile"
    : `${company?.company_type ?? ""} ${company?.company_name ?? ""}`.trim();

  const isRootActive = pathname === ROOT;

  return (
    <div
      className="
        fixed left-0 right-0
        top-[48px]
        z-30
        bg-white dark:bg-[#020617]
        border-b border-gray-200/60 dark:border-gray-700/60
        flex items-center
        py-2
      "
    >
      <div
        className="
          flex items-center gap-6
          px-8
          overflow-x-auto scrollbar-hide
          w-full min-w-max
        "
      >
        {/* BRAND (CLICKABLE) */}
        <Link
          href={ROOT}
          className={`flex items-center gap-3 pr-6 border-r border-gray-200/60 dark:border-gray-700/60 transition-colors ${
            isRootActive
              ? "text-turquoise font-semibold"
              : "text-gray-700 dark:text-gray-300 hover:text-turquoise"
          }`}
        >
          <div
            className="flex-shrink-0"
            style={{
              width: 32,
              height: 32,
              minWidth: 32,
              minHeight: 32,
              maxWidth: 32,
              maxHeight: 32,
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src={logoSrc}
              alt="Company Logo"
              draggable={false}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                display: "block",
              }}
              onError={(e) => {
                e.currentTarget.src = "/company/logo-app.png";
              }}
            />
          </div>

          <span className="text-base font-semibold whitespace-nowrap">
            {title}
          </span>
        </Link>

        {/* SUBMENU DINAMIS */}
        <div className="flex items-center gap-4 min-w-max">
          {menu.map((item: any) => {
            const active =
              pathname === item.route ||
              pathname.startsWith(item.route + "/");

            return (
              <Link
                key={item.id}
                href={item.route}
                className={`text-sm whitespace-nowrap pb-2 transition-colors ${
                  active
                    ? "text-turquoise font-semibold"
                    : "text-gray-700 dark:text-gray-300 hover:text-turquoise"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}