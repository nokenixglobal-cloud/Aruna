//=====================================================================
// apps/web/app/admin/unit-usaha/components/UnitUsahaStatistics.tsx
//=====================================================================

"use client";

import {
  Building2,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import StatCard from "@/components/ui/cards/StatCard";

import { UnitUsahaStatistics as Statistics } from "../types/unit-usaha.types";

interface Props {
  statistics: Statistics;
}

export default function UnitUsahaStatistics({
  statistics,
}: Props) {
  return (
    <section
      className="
        grid
        gap-5

        grid-cols-1

        sm:grid-cols-2

        xl:grid-cols-4
      "
    >
      <StatCard
        title="Total Unit Usaha"
        value={statistics.total}
        note="Seluruh unit usaha terdaftar"
        icon={Building2}
        variant="info"
      />

      <StatCard
        title="Unit Aktif"
        value={statistics.active}
        note="Status aktif"
        icon={CheckCircle2}
        variant="success"
      />

      <StatCard
        title="Unit Nonaktif"
        value={statistics.inactive}
        note="Status nonaktif"
        icon={XCircle}
        variant="danger"
      />

      <StatCard
        title="Company"
        value={statistics.companies}
        note="Company dengan unit usaha"
        icon={Building2}
        variant="governance"
      />
    </section>
  );
}
