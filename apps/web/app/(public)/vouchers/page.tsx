//=================================================
// D:\aruna\apps\web\app\(public)\vouchers\page.tsx
//=================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import { TicketPercent } from "lucide-react";

export default function VouchersPage() {
  const vouchers: any[] = [];

  if (!vouchers.length)
    return (
      <EmptyState
        title="Belum Ada Voucher"
        description="Promo dan reward kamu akan tampil di sini."
      />
    );

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {vouchers.map((v, i) => (
        <GlassCard key={i} className="p-6">
          <div className="flex items-center gap-3">
            <TicketPercent className="text-emerald-500" />
            <h3 className="font-semibold">{v.code}</h3>
          </div>
          <p className="text-sm text-neutral-500 mt-2">{v.desc}</p>
        </GlassCard>
      ))}
    </div>
  );
}
