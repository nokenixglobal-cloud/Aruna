//=================================================================
// apps\web\app\dashboard\(company)\keuangan\pemasukan\list\page.tsx
//=================================================================

"use client";

import Link from "next/link";

import PageHeader from "@/components/ui/common/PageHeader";
import CartTable, {
  type TableColumn,
} from "@/components/ui/tables/CartTable";
import ActionButton from "@/components/ui/buttons/ActionButton";

type RowData = {
  no: number;
  date: string;
  customer: string;
  jenis: string;
  akun: string;
  nominal: string;
};

export default function ListPemasukan() {
  const columns: TableColumn<RowData>[] = [
    { key: "no", label: "No" },
    { key: "date", label: "Tanggal" },
    { key: "customer", label: "Customer" },
    { key: "jenis", label: "Jenis" },
    { key: "akun", label: "Akun Kas" },
    {
      key: "nominal",
      label: "Nominal",
      align: "right",
    },
  ];

  const data: RowData[] = [];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Daftar Pemasukan"
        actions={
          <Link href="/dashboard/keuangan/pemasukan/tambah">
            <ActionButton variant="primary">
              + Tambah
            </ActionButton>
          </Link>
        }
      />

      <CartTable<RowData>
        columns={columns}
        data={data}
        striped
        hoverable
      />
    </div>
  );
}