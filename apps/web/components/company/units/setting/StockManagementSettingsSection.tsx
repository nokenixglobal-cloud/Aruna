//======================================================================================
// D:\aruna\apps\web\components\company\units\setting\StockManagementSettingsSection.tsx
//======================================================================================

"use client";

import { useState } from "react";
import { ArrowLeft, Boxes, AlertTriangle, Settings2 } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import TextInput from "@/components/ui/forms/TextInput";

interface Props {
  showHeader?: boolean;
}

export default function StockManagementSettingsSection({ showHeader = true }: Props) {
  const router = useRouter();

  const [autoReduce, setAutoReduce] = useState(true);
  const [allowNegativeStock, setAllowNegativeStock] = useState(false);
  const [lowStockAlert, setLowStockAlert] = useState(true);
  const [minimumGlobal, setMinimumGlobal] = useState("10");
  const [stockUnit, setStockUnit] = useState("Gram");

  return (
    <div className="space-y-6 pb-24">

      {showHeader && (
        <PageHeader
          title="Manajemen Stok"
          subtitle="Pengaturan sistem kontrol stok bahan & produk"
          icon={<Settings2 size={24} />}
          gradient
          className="mt-3"          
          actions={
            <ActionButton variant="outline" icon={<ArrowLeft size={18} />} onClick={() => router.back()}>
              Kembali
            </ActionButton>
          }
        />
      )}

      {/* ================= SISTEM STOK ================= */}
      <GlassCard className="p-10 rounded-3xl space-y-8">
        <SectionTitle title="Pengaturan Sistem Stok" />

        <div className="grid md:grid-cols-2 gap-6">

          <div className="space-y-4">
            <CheckboxFilterItem
              label="Pengurangan Stok Otomatis saat Transaksi"
              checked={autoReduce}
              onChange={setAutoReduce}
            />

            <CheckboxFilterItem
              label="Izinkan Stok Minus"
              checked={allowNegativeStock}
              onChange={setAllowNegativeStock}
            />

            <CheckboxFilterItem
              label="Aktifkan Notifikasi Stok Minimum"
              checked={lowStockAlert}
              onChange={setLowStockAlert}
            />
          </div>

          <div className="space-y-6">
            <TextInput
              label="Batas Minimum Default"
              value={minimumGlobal}
              onChange={(v) => setMinimumGlobal(v as string)}
              placeholder="Contoh: 10"
            />

            <TextInput
              label="Satuan Stok Default"
              value={stockUnit}
              onChange={(v) => setStockUnit(v as string)}
              placeholder="Contoh: Gram, Liter, Pcs"
            />
          </div>
        </div>
      </GlassCard>

      {/* ================= INFO LOGIKA ================= */}
      <GlassCard className="p-8 rounded-3xl space-y-4 bg-amber-50/40 dark:bg-amber-900/10 border border-amber-200/40">
        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-semibold">
          <AlertTriangle size={18} />
          Cara Kerja Sistem
        </div>
        <ul className="text-sm text-muted-foreground space-y-2 list-disc ml-5">
          <li>Jika pengurangan otomatis aktif, stok akan berkurang setiap transaksi penjualan.</li>
          <li>Jika stok minus diizinkan, sistem tetap memproses transaksi walau stok habis.</li>
          <li>Notifikasi stok minimum muncul ketika stok ≤ batas minimum.</li>
        </ul>
      </GlassCard>

      {/* ================= AKSI ================= */}
      <div className="flex justify-center pt-4">
        <ActionButton className="min-w-[240px]">
          Simpan Pengaturan Stok
        </ActionButton>
      </div>

    </div>
  );
}
