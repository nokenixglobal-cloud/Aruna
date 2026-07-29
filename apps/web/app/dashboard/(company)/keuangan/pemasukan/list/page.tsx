//=================================================================
// D:\aruna\apps\web\app\dashboard\keuangan\pemasukan\list\page.tsx
//=================================================================

"use client";

import PageHeader from "@/components/ui/common/PageHeader";
import CartTable from "@/components/ui/tables/CartTable";
import ActionButton from "@/components/ui/buttons/ActionButton";
import Link from "next/link";

export default function ListPemasukan() {
  const columns = [
    { key: "no", label: "No" },
    { key: "date", label: "Tanggal" },
    { key: "customer", label: "Customer" },
    { key: "jenis", label: "Jenis" },
    { key: "akun", label: "Akun Kas" },
    { key: "nominal", label: "Nominal", align: "right" },
  ];

  const data = [];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Daftar Pemasukan"
        actions={
          <Link href="/dashboard/keuangan/pemasukan/tambah">
            <ActionButton variant="primary">+ Tambah</ActionButton>
          </Link>
        }
      />
      <CartTable columns={columns} data={data} striped hoverable />
    </div>
  );
}
