//============================================
// apps\web\components\subheader\SubHeader.tsx
//============================================

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import axios from "@/lib/axios";

type MenuItem = {
  id: string;
  label: string;
  route: string;
  module: string;
  order_number?: number;
};

type Company = {
  company_name?: string;
  company_logo?: string | null;
};

type Props = {
  module: string;
  root: string;
  title: string;
};

export default function SubHeader({
  module,
  root,
  title,
}: Props) {

  const pathname = usePathname();

  const [company, setCompany] = useState<Company | null>(null);
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    Promise.all([
      axios.get("/auth/user/me"),
      axios.get("/menus/sidebar"),
    ])
      .then(([userRes, menuRes]) => {

        const user =
          userRes.data?.data ??
          userRes.data;

        setCompany(
          user.company ??
          user.user?.company ??
          null
        );

        const allMenus =
          menuRes.data?.data ??
          menuRes.data;

        const current =
          allMenus.find(
            (m: any) => m.module === module
          );

        setMenus(current?.children || []);

      })
      .finally(() => setLoading(false));

  }, [module]);

  const submenu = useMemo(() => {
    return [...menus].sort(
      (a, b) =>
        (a.order_number ?? 0) -
        (b.order_number ?? 0)
    );
  }, [menus]);

  if (loading) return null;

  const API =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  const BASE_URL = API.replace("/api", "");

  const logo =
    company?.company_logo
      ? `${BASE_URL}/uploads/company-logo/${company.company_logo}`
      : "/company/logo-app.png";

  return (
    <div className="fixed top-[48px] left-0 right-0 z-30
      bg-white dark:bg-[#020617]
      border-b border-slate-200 dark:border-slate-700">

      <div className="flex items-center gap-8
        overflow-x-auto
        px-8 py-2">

        <div className="flex items-center gap-3
          border-r pr-6">

          <img
            src={logo}
            className="w-8 h-8 object-contain"
          />

          <Link
            href={root}
            className={
              pathname === root
                ? "font-semibold text-turquoise"
                : ""
            }
          >
            {title}
          </Link>

        </div>

        <div className="flex gap-5">

          {submenu.map((m) => {

            const active =
              pathname === m.route ||
              pathname.startsWith(
                `${m.route}/`
              );

            return (

              <Link
                key={m.id}
                href={m.route}
                className={
                  active
                    ? "font-semibold text-turquoise"
                    : "text-slate-600 dark:text-slate-300"
                }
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