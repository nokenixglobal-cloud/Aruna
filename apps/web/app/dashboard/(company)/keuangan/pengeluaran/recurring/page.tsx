//========================================================================
// D:\aruna\apps\web\app\dashboard\keuangan\pengeluaran\recurring\page.tsx
//========================================================================

"use client";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable from "@/components/ui/tables/CartTable";

export default function RecurringPengeluaran() {
  const columns = [
    { key: "no", label: "No" },
    { key: "nama", label: "Nama Pengeluaran" },
    { key: "kategori", label: "Kategori" },
    { key: "frekuensi", label: "Frekuensi" },
    { key: "nominal", label: "Nominal", align: "right" },
    { key: "status", label: "Status" },
  ];

  const data: any[] = [];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Pengeluaran Berulang"
        subtitle="Transaksi otomatis seperti gaji, sewa, langganan"
        className="mt-8"        
        actions={<ActionButton variant="primary">+ Tambah Jadwal</ActionButton>}
      />

      <GlassCard>
        <CartTable columns={columns} data={data} striped hoverable />
      </GlassCard>
    </div>
  );
}
