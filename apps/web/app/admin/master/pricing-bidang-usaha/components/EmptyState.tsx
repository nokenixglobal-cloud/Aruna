//======================================================
// apps/web/app/admin/master/pricing/components/EmptyState.tsx
//======================================================

"use client";
import { Wallet } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import CommonEmptyState from "@/components/ui/common/EmptyState";

export default function EmptyState() {
  return (
    <GlassCard
      className="
        px-10
        py-20
      "
    >
      <CommonEmptyState
        title="Belum Ada Pricing"
        description="
          Belum ada konfigurasi harga
          langganan untuk Bidang Usaha.
          Tambahkan harga tahunan dan
          bulanan agar dapat digunakan
          oleh sistem.
        "
        icon={
          <div
            className="
              flex
              h-20
              w-20
              items-center
              justify-center
              rounded-full
              bg-emerald-100
              dark:bg-emerald-900/30
            "
          >
            <Wallet
              className="
                h-10
                w-10
                text-emerald-600
              "
              aria-hidden="true"
            />
          </div>
        }
        variant="default"
      />
    </GlassCard>
  );
}