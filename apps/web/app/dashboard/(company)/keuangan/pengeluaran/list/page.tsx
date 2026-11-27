//===================================================================
// apps\web\app\dashboard\(company)\keuangan\pengeluaran\list\page.tsx
//===================================================================

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import CartTable, {
  TableColumn,
} from "@/shared/unit-features/penjualan/components/CartTable";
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
        const res = await axios.get(
          "/company/accounting/expense-records",
        );

        const expenses =
          res.data?.data ||
          res.data ||
          [];

        const mapped: RowPengeluaran[] =
          expenses.map(
            (expense: any, index: number) => {
              const amount = Number(
                expense.amount || 0,
              );

              return {
                no: index + 1,
                date: expense.date,
                vendor:
                  expense.description || "-",
                kategori:
                  expense.expense_type_name ||
                  "-",
                akun:
                  expense.cash_account_name ||
                  "-",
                nominal: amount,
                nominalFormatted:
                  amount.toLocaleString(
                    "id-ID",
                  ),
                status:
                  expense.approval_status === "pending"
                    ? "Menunggu Approval"
                    : expense.approval_status === "rejected"
                      ? "Ditolak"
                      : "Disetujui",
              };
            },
          );

        setRows(mapped);
      } catch (error) {
        console.error(
          "FETCH EXPENSE LIST ERROR",
          error,
        );
      }
    })();
  }, []);

  const columns: TableColumn<RowPengeluaran>[] =
    [
      {
        key: "no",
        label: "No",
      },
      {
        key: "date",
        label: "Tanggal",
      },
      {
        key: "vendor",
        label: "Vendor / Keterangan",
      },
      {
        key: "kategori",
        label: "Kategori",
      },
      {
        key: "akun",
        label: "Akun Kas",
      },
      {
        key: "nominalFormatted",
        label: "Nominal",
        align: "right",
      },
      {
        key: "status",
        label: "Status",
      },
    ];

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/* =====================================================
          PAGE HEADER
      ===================================================== */}

      <PageHeader
        title="Daftar Pengeluaran"
        subtitle="Semua transaksi pengeluaran perusahaan"
        className="mt-6"
        actions={
          <Link
            href="/dashboard/keuangan/pengeluaran/tambah"
          >
            <ActionButton variant="primary">
              + Tambah Pengeluaran
            </ActionButton>
          </Link>
        }
      />

      {/* =====================================================
          TABLE CONTAINER
      ===================================================== */}

      <div
        className="
          overflow-hidden
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          shadow-sm
          transition-colors
          duration-300
        "
      >
        {/* Theme accent */}
        <div
          className="
            h-px
            w-full
            opacity-60
          "
          style={{
            background: `
              linear-gradient(
                90deg,
                transparent,
                var(--primary),
                var(--accent),
                transparent
              )
            `,
          }}
        />

        <div className="p-1">
          <CartTable
            columns={columns}
            data={rows}
            striped
            hoverable
          />
        </div>
      </div>
    </div>
  );
}
