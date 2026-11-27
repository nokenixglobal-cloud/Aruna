//=======================================================================
//apps\web\app\admin\tenants-seller\components\TenantSellerStatistics.tsx
//=======================================================================
"use client";

import { BriefcaseBusiness, CircleCheck, CircleX, Store } from "lucide-react";
import StatCard from "@/components/ui/cards/StatCard";
import type { TenantSeller } from "../types/tenant-seller.types";

type Props = { data: TenantSeller[] };

export default function TenantSellerStatistics({ data }: Props) {
  const active = data.filter((tenant) => tenant.is_active === true || tenant.is_active === 1).length;
  const inactive = data.length - active;
  const withBusinessField = data.filter((tenant) => Boolean(tenant.bidang_nama && tenant.bidang_nama !== "-")).length;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <StatCard title="Total Ditampilkan" value={data.length} icon={<Store size={18} />} variant="info" size="sm" />
      <StatCard title="Aktif" value={active} icon={<CircleCheck size={18} />} variant="success" size="sm" />
      <StatCard title="Nonaktif" value={inactive} icon={<CircleX size={18} />} variant="warning" size="sm" />
      <StatCard title="Bidang Terisi" value={withBusinessField} icon={<BriefcaseBusiness size={18} />} variant="leadership" size="sm" />
    </div>
  );
}
