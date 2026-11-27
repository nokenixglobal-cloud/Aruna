//=======================================================================================
//apps\web\app\admin\konfigurasi\role-permissions\components\RolePermissionStatistics.tsx
//=======================================================================================
"use client";

import { CheckCircle2, KeyRound, ListChecks } from "lucide-react";
import SummaryCard from "@/components/ui/cards/SummaryCard";

type Props = {
  totalCount: number;
  assignedCount: number;
};

export default function RolePermissionStatistics({ totalCount, assignedCount }: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <SummaryCard
        icon={<KeyRound size={21} />}
        title="Hak Akses Tersedia"
        value={totalCount}
        description="Tindakan yang tersedia pada menu dan fitur"
      />
      <SummaryCard
        icon={<CheckCircle2 size={21} />}
        title="Hak Akses Dipilih"
        value={assignedCount}
        description="Tindakan yang diberikan ke role ini"
        tone="success"
      />
      <SummaryCard
        icon={<ListChecks size={21} />}
        title="Hak Akses Belum Dipilih"
        value={totalCount - assignedCount}
        description="Tindakan yang belum diberikan ke role"
      />
    </div>
  );
}
