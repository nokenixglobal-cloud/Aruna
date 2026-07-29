//==============================================
// D:\aruna\apps\web\app\(public)\order\page.tsx
//==============================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import { Package } from "lucide-react";

export default function OrdersPage() {
  const orders: any[] = []; // nanti isi dari API

  if (!orders.length)
    return (
      <EmptyState
        title="Belum Ada Pesanan"
        description="Pesanan yang sudah kamu checkout akan muncul di sini."
      />
    );

  return (
    <div className="space-y-6">
      {orders.map((o, i) => (
        <GlassCard key={i} className="p-6 flex justify-between items-center">
          <div>
            <h3 className="font-semibold text-lg">Order #{o.id}</h3>
            <p className="text-sm text-neutral-500">Status: {o.status}</p>
          </div>
          <Package className="text-emerald-500" />
        </GlassCard>
      ))}
    </div>
  );
}
