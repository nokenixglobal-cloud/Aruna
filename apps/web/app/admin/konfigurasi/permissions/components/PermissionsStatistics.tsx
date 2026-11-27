//======================================================================
// apps\web\app\admin\konfigurasi\permissions\components\PermissionsStatistics.tsx
//======================================================================

"use client";

import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Boxes,
} from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";

import type {
  PermissionStatistics,
} from "../types/permissions.types";

interface Props {
  statistics: PermissionStatistics;
}

export default function PermissionsStatistics({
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
      <SummaryCard
        title="Total Hak Akses"
        value={statistics.total}
        icon={<ShieldCheck size={21} />}
        description="Semua tindakan yang terdaftar"
        tone="neutral"
        variant="glass"
      />

      <SummaryCard
        title="Hak Akses Aktif"
        value={statistics.active}
        icon={<CheckCircle2 size={21} />}
        description="Tindakan yang dapat diberikan ke role"
        tone="success"
        variant="glass"
      />

      <SummaryCard
        title="Hak Akses Nonaktif"
        value={statistics.inactive}
        icon={<XCircle size={21} />}
        description="Tindakan yang tidak dapat diberikan"
        tone="danger"
        variant="glass"
      />

      <SummaryCard
        title="Fitur Terdaftar"
        value={statistics.features}
        icon={<Boxes size={21} />}
        description="Menu dan fitur yang memiliki tindakan"
        tone="neutral"
        variant="glass"
      />
    </div>
  );
}
