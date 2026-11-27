"use client";

import { Building2, CircleCheck, CircleX, Puzzle } from "lucide-react";
import StatCard from "@/components/ui/cards/StatCard";
import type { CompanyAddon } from "../types/company-addon.types";

export default function CompanyAddonsStatistics({ data }: { data: CompanyAddon[] }) {
  const active = data.filter((row) => row.is_active).length;
  const inactive = data.length - active;
  const companies = new Set(data.map((row) => row.company_id)).size;
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
    <StatCard title="Pemasangan Ditampilkan" value={data.length} icon={<Puzzle size={18} />} variant="info" size="sm" />
    <StatCard title="Add-on Aktif" value={active} icon={<CircleCheck size={18} />} variant="success" size="sm" />
    <StatCard title="Add-on Nonaktif" value={inactive} icon={<CircleX size={18} />} variant="warning" size="sm" />
    <StatCard title="Company" value={companies} icon={<Building2 size={18} />} variant="leadership" size="sm" />
  </div>;
}
