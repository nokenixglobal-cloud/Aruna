//======================================================================
// D:\aruna\apps\web\app\dashboard\keuangan\pemasukan\recurring\page.tsx
//======================================================================

"use client";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable from "@/components/ui/tables/CartTable";

export default function RecurringPemasukan() {
  const columns = [
    { key: "no", label: "No" },
    { key: "nama", label: "Nama Pemasukan" },
    { key: "customer", label: "Customer" },
    { key: "frekuensi", label: "Frekuensi" },
    { key: "nominal", label: "Nominal", align: "right" },
    { key: "akun", label: "Akun Kas" },
    { key: "status", label: "Status" },
  ];

  const data: any[] = [];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Pemasukan Berulang"
        subtitle="Tagihan rutin seperti kontrak jasa, sewa, membership"
        actions={<ActionButton variant="primary">+ Tambah Jadwal</ActionButton>}
      />

      <GlassCard>
        <CartTable columns={columns} data={data} striped hoverable />
      </GlassCard>
    </div>
  );
}
