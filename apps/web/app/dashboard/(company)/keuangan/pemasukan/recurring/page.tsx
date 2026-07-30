//======================================================================
// apps\web\app\dashboard\(company)\keuangan\pemasukan\recurring\page.tsx
//======================================================================

"use client";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable, {
  type TableColumn,
} from "@/components/ui/tables/CartTable";

type RowData = {
  no: number;
  nama: string;
  customer: string;
  frekuensi: string;
  nominal: string;
  akun: string;
  status: string;
};

export default function RecurringPemasukan() {
  const columns: TableColumn<RowData>[] = [
    { key: "no", label: "No" },
    { key: "nama", label: "Nama Pemasukan" },
    { key: "customer", label: "Customer" },
    { key: "frekuensi", label: "Frekuensi" },
    {
      key: "nominal",
      label: "Nominal",
      align: "right",
    },
    { key: "akun", label: "Akun Kas" },
    { key: "status", label: "Status" },
  ];

  const data: RowData[] = [];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Pemasukan Berulang"
        subtitle="Tagihan rutin seperti kontrak jasa, sewa, membership"
        actions={
          <ActionButton variant="primary">
            + Tambah Jadwal
          </ActionButton>
        }
      />

      <GlassCard>
        <CartTable<RowData>
          columns={columns}
          data={data}
          striped
          hoverable
        />
      </GlassCard>
    </div>
  );
}