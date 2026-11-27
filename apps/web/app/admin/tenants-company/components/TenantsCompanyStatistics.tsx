//===========================================================================
// apps/web/app/admin/tenants-company/components/TenantsCompanyStatistics.tsx
//===========================================================================

"use client";

import {
  Building2,
  CheckCircle2,
  Clock3,
  Ban,
} from "lucide-react";

import StatCard from "@/components/ui/cards/StatCard";

import type {
  TenantsCompanyStatistics,
} from "../types/tenantsCompany.types";

interface Props {
  statistics: TenantsCompanyStatistics;
}

export default function TenantsCompanyStatistics({
  statistics,
}: Props) {
  return (
    <div
      className="
        grid
        grid-cols-1
        sm:grid-cols-2
        xl:grid-cols-4
        gap-5
      "
    >
      <StatCard
        title="Total Perusahaan"
        value={statistics.total}
        icon={<Building2 size={18} />}
        variant="info"
      />

      <StatCard
        title="Perusahaan Aktif"
        value={statistics.active}
        icon={<CheckCircle2 size={18} />}
        variant="success"
      />

      <StatCard
        title="Menunggu Approval"
        value={statistics.pending}
        icon={<Clock3 size={18} />}
        variant="warning"
      />

      <StatCard
        title="Tidak Aktif"
        value={statistics.inactive}
        icon={<Ban size={18} />}
        variant="danger"
      />
    </div>
  );
}
