//==========================================
//apps\web\app\dashboard\employee\layout.tsx
//==========================================
"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  CalendarDays,
  Clock3,
  FileText,
  LayoutDashboard,
} from "lucide-react";

import UserMenuPublic from "@/components/auth/UserMenuPublic";
import { useDashboard } from "@/app/dashboard/_core";
import EmployeeHeaderBrand from "@/app/dashboard/employee/components/EmployeeHeaderBrand";
import {
  hasCompanyWorkspaceAccess,
  isCompanyStaffUser,
} from "@/app/dashboard/_core/dashboard-access";

const EMPLOYEE_LINKS = [
  { label: "Ringkasan", href: "/dashboard/employee", icon: LayoutDashboard },
  { label: "Absensi", href: "/dashboard/employee/attendance", icon: Clock3 },
  { label: "Pengajuan", href: "/dashboard/employee/requests", icon: FileText },
  { label: "Jadwal", href: "/dashboard/employee/schedule", icon: CalendarDays },
  { label: "Riwayat", href: "/dashboard/employee/history", icon: Activity },
  { label: "Laporan", href: "/dashboard/employee/report", icon: FileText },
];

export default function EmployeeDashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, user, company, sidebarMenus, units } = useDashboard();

  const isCompanyStaff = isCompanyStaffUser(user);
  // A STAFF account may be granted only Unit-scoped access. In that case the
  // Company menu tree is intentionally empty, while `units` contains only
  // Units granted through Team Access.
  const canOpenCompanyDashboard = hasCompanyWorkspaceAccess(sidebarMenus) || units.length > 0;

  useEffect(() => {
    if (loading) return;
    if (!user || !isCompanyStaff) {
      const hasCompanyScope = user?.roles?.some((role) => role.scope?.trim().toLowerCase() === "company");
      router.replace(hasCompanyScope ? "/dashboard" : "/products");
    }
  }, [isCompanyStaff, loading, router, user]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border-soft)] bg-[var(--card)]/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 max-w-[1600px] items-center gap-4 px-4 sm:px-6">
          <EmployeeHeaderBrand company={company} />

          <nav aria-label="Navigasi Employee" className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex">
            {EMPLOYEE_LINKS.map(({ label, href, icon: Icon }) => {
              const active = href === "/dashboard/employee"
                ? pathname === href
                : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${active ? "bg-[var(--brand-primary-soft)] text-[var(--primary)]" : "text-[var(--text-soft)] hover:bg-[var(--surface-soft)] hover:text-[var(--fg)]"}`}
                >
                  <Icon size={15} />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-3">
            <UserMenuPublic canOpenCompanyDashboard={canOpenCompanyDashboard} />
          </div>
        </div>

        <nav aria-label="Navigasi Employee" className="flex gap-1 overflow-x-auto border-t border-[var(--border-soft)] px-3 py-2 lg:hidden">
          {EMPLOYEE_LINKS.map(({ label, href, icon: Icon }) => {
            const active = href === "/dashboard/employee"
              ? pathname === href
              : pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold ${active ? "bg-[var(--brand-primary-soft)] text-[var(--primary)]" : "text-[var(--text-soft)]"}`}>
                <Icon size={14} /> {label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:py-7">
        {children}
      </main>
    </div>
  );
}
