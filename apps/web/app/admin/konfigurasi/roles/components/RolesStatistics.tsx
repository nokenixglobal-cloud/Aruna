//====================================================================
// apps\web\app\admin\konfigurasi\roles\components\RolesStatistics.tsx
//====================================================================

"use client";

import {
  Shield,
  ShieldCheck,
  Layers3,
  Layers,
} from "lucide-react";

import StatCard from "@/components/ui/cards/StatCard";

import type {
  RolesStatistics as RolesStatisticsType,
} from "../types/roles.types";

interface Props {
  statistics: RolesStatisticsType;
}

export default function RolesStatistics({
  statistics,
}: Props) {
  return (
    <div
      className="
        grid
        grid-cols-1
        gap-4
        sm:grid-cols-2
        xl:grid-cols-4
      "
    >
      {/* =====================================================
          TOTAL ROLE
      ===================================================== */}

      <StatCard
        title="Total Role"
        value={statistics.total}
        icon={Shield}
        variant="info"
      />

      {/* =====================================================
          ROLE AKTIF
      ===================================================== */}

      <StatCard
        title="Role Aktif"
        value={statistics.active}
        icon={ShieldCheck}
        variant="success"
      />

      {/* =====================================================
          TOTAL SCOPE
      ===================================================== */}

      <StatCard
        title="Total Scope"
        value={statistics.scopes}
        icon={Layers3}
        variant="leadership"
      />

      {/* =====================================================
          SCOPE AKTIF
      ===================================================== */}

      <StatCard
        title="Scope Aktif"
        value={statistics.active_scopes}
        icon={Layers}
        variant="governance"
      />
    </div>
  );
}