//===================================================================
// apps\web\app\dashboard\(company)\keuangan\pengeluaran\list\page.tsx
//===================================================================

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import CartTable, { TableColumn } from "@/components/ui/tables/CartTable";
import ActionButton from "@/components/ui/buttons/ActionButton";

type RowPengeluaran = {
  no: number;
  date: string;
  vendor: string;
  kategori: string;
  akun: string;
  nominal: number;
  nominalFormatted: string;
  status: string;
};

export default function ListPengeluaran() {
  const [rows, setRows] = useState<RowPengeluaran[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get("/company/accounting/expense-records");

        const expenses = res.data?.data || res.data || [];

        const mapped = expenses.map((e: any, i: number) => ({
          no: i + 1,
          date: e.date,
          vendor: e.description || "-",
          kategori: e.expense_type_name || "-",
          akun: e.cash_account_name || "-",
          nominal: Number(e.amount || 0),
          nominalFormatted: Number(e.amount || 0).toLocaleString("id-ID"),
          status: e.status || "Posted",
        }));

        setRows(mapped);
      } catch (err) {
        console.error("FETCH EXPENSE LIST ERROR", err);
      }
    })();
  }, []);

  const columns: TableColumn<RowPengeluaran>[] = [
    { key: "no", label: "No" },
    { key: "date", label: "Tanggal" },
    { key: "vendor", label: "Vendor / Keterangan" },
    { key: "kategori", label: "Kategori" },
    { key: "akun", label: "Akun Kas" },
    { key: "nominalFormatted", label: "Nominal", align: "right" },
    { key: "status", label: "Status" },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Daftar Pengeluaran"
        subtitle="Semua transaksi pengeluaran perusahaan"
        className="mt-8"
        actions={
          <Link href="/dashboard/keuangan/pengeluaran/tambah">
            <ActionButton variant="primary">
              + Tambah Pengeluaran
            </ActionButton>
          </Link>
        }
      />

      <CartTable columns={columns} data={rows} striped hoverable />
    </div>
  );
}