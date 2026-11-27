//======================================================================
// apps/web/app/admin/users/components/UsersStatistics.tsx
//======================================================================

"use client";

import {
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
} from "lucide-react";

import StatCard from "@/components/ui/cards/StatCard";

interface UsersStatisticsProps {
  statistics: {
    total: number;
    active: number;
    inactive: number;
    admin: number;
  };
}

export default function UsersStatistics({
  statistics,
}: UsersStatisticsProps) {
  return (
    <div
      className="
        grid
        grid-cols-2
        gap-3
        sm:grid-cols-4
      "
    >
      <StatCard
        title="Total"
        value={statistics.total}
        icon={<Users size={18} />}
        variant="info"
        size="sm"
      />

      <StatCard
        title="Aktif"
        value={statistics.active}
        icon={<UserCheck size={18} />}
        variant="success"
        size="sm"
      />

      <StatCard
        title="Nonaktif"
        value={statistics.inactive}
        icon={<UserX size={18} />}
        variant="warning"
        size="sm"
      />

      <StatCard
        title="Admin"
        value={statistics.admin}
        icon={<ShieldCheck size={18} />}
        variant="leadership"
        size="sm"
      />
    </div>
  );
}