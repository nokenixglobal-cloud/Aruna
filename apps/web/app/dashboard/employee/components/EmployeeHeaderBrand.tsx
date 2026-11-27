//========================================================
// apps/web/app/dashboard/employee/components/EmployeeHeaderBrand.tsx
//========================================================

"use client";

import Link from "next/link";
import type { DashboardCompany } from "@/app/dashboard/_core/types";

interface EmployeeHeaderBrandProps {
  company: DashboardCompany | null;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api")
  .replace(/\/api\/?$/, "");

function resolveLogo(companyLogo?: string | null) {
  const logo = String(companyLogo ?? "").trim();
  if (!logo) return "/company/logo-app.png";
  if (/^https?:\/\//i.test(logo) || logo.startsWith("/")) return logo;
  return `${API_BASE}/uploads/company-logo/${logo}`;
}

export default function EmployeeHeaderBrand({ company }: EmployeeHeaderBrandProps) {
  const name = String(company?.company_name ?? "Company").trim() || "Company";
  const tagline = String(company?.tagline ?? "").trim() || "Ruang kerja karyawan";

  return (
    <Link
      href="/dashboard/employee"
      aria-label={`${name} — ${tagline}`}
      className="flex min-w-0 items-center gap-3"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]">
        <img
          src={resolveLogo(company?.company_logo)}
          alt={`Logo ${name}`}
          className="h-full w-full object-contain p-1"
          onError={(event) => {
            event.currentTarget.src = "/company/logo-app.png";
          }}
        />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-extrabold tracking-tight text-[var(--fg)]">
          {name}
        </span>
        <span className="block truncate text-[10px] leading-4 text-[var(--text-soft)]">
          {tagline}
        </span>
      </span>
    </Link>
  );
}
