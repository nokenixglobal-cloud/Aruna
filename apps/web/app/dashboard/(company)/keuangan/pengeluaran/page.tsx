//===============================================================
// apps\web\app\dashboard\(company)\keuangan\pengeluaran\page.tsx
//===============================================================

"use client";

import Link from "next/link";
import {
  Wallet,
  TrendingDown,
  CardSimIcon,
  ArrowDownCircle,
  List,
  Repeat,
  CheckCircle2,
  Plus,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import { useEffect, useState } from "react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import StatCard from "@/components/ui/cards/StatCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import CartTable, { TableColumn } from "@/components/ui/tables/CartTable";
import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";

type RowKasKeluar = {
  id: string;
  tanggal: string;
  jenis: string;
  keterangan: string;
  bukti: string;
  nominal: number;
  akun_kas: string;
  metode: string;
  danaTersedia: number;
};

export default function DashboardPengeluaran() {
  const base = "/dashboard/keuangan/pengeluaran";

  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<any[]>([]);
  const [rows, setRows] = useState<RowKasKeluar[]>([]);

  const [openModal, setOpenModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [targetDeleteId, setTargetDeleteId] = useState<string | null>(null);

  /* ================= FETCH ================= */

  const loadExpenses = async () => {
    const res = await axios.get("/company/accounting/expense-records");

    const expenses = res.data?.data || res.data || [];

    setRows(
      expenses.map((e: any) => ({
        id: e.id,
        tanggal: e.date,
        jenis: e.expense_type_name,
        keterangan: e.description,
        bukti: e.reference_no,
        nominal: Number(e.amount),
        akun_kas: e.cash_account_name,
        metode: e.payment_method_name,
        danaTersedia: Number(e.remaining_budget || 0),
      }))
    );
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(
          "/company/accounting/expense-records/summary"
        );

        setTotal(Number(res.data.total || 0));
        setCategories(res.data.categories || []);

        await loadExpenses();
      } catch (e: any) {
        console.log("API ERROR:", e?.response?.data);
      }
    })();
  }, []);

  /* ================= DELETE ================= */

  const handleConfirmDelete = async () => {
    if (!targetDeleteId) return;

    try {
      await fetch(
        `/api/company/accounting/expense-records/${targetDeleteId}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Authorization: `Tenant ${passwordInput.trim()}`,
          },
        }
      );

      setPasswordInput("");
      setTargetDeleteId(null);
      setOpenModal(false);

      await loadExpenses();
    } catch (err) {
      console.error("DELETE FAILED", err);
      alert("Gagal menghapus data");
    }
  };

  /* ================= TABLE ================= */

  const columns: TableColumn<RowKasKeluar>[] = [
    { key: "no", label: "No", className: "w-15" },
    { key: "tanggal", label: "Tanggal", className: "w-32" },
    { key: "jenis", label: "Jenis Pengeluaran", className: "w-50" },
    { key: "keterangan", label: "Keterangan", className: "w-60" },
    { key: "bukti", label: "No. Bukti", className: "w-32" },
    { key: "danaTersediaFormatted", label: "Dana Tersedia", align: "right" },
    { key: "nominalFormatted", label: "Nominal", align: "right" },
    { key: "akun_kas", label: "Akun Kas" },
    { key: "metode", label: "Metode" },
    {
      key: "aksi",
      label: "Aksi",
      align: "right",
      className: "w-32",
      render: (row, index) => (
        <div className="flex items-center justify-end gap-2">

          <ActionButton
            icon={Eye}
            variant="ghost"
            size="sm"
            title="Detail"
            onClick={() => alert(`Detail baris ${index + 1}`)}
            className="!p-2 !rounded-lg hover:!bg-gray-200/60 dark:hover:!bg-white/20"
          />

          <ActionButton
            icon={Pencil}
            variant="ghost"
            size="sm"
            title="Edit"
            onClick={() => alert(`Edit baris ${index + 1}`)}
            className="!p-2 !rounded-lg hover:!bg-gray-200/60 dark:hover:!bg-white/20"
          />

          <ActionButton
            type="button"
            icon={<Trash2 size={16} />}
            variant="ghost"
            size="sm"
            title="Hapus"
            onClick={() => {
              setTargetDeleteId(row.id);
              setOpenModal(true);
            }}
            className="!p-2 !rounded-lg !text-red-500 hover:!bg-red-100/60 dark:hover:!bg-red-900/30"
          />
        </div>
      ),
    },
  ];

  const tableData = rows.map((r, i) => ({
    ...r,
    no: i + 1,
    tanggal: new Date(r.tanggal).toLocaleDateString("id-ID"),
    nominalFormatted: r.nominal.toLocaleString("id-ID"),
    danaTersediaFormatted: r.danaTersedia.toLocaleString("id-ID"),
  }));

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Dashboard Pengeluaran"
        subtitle="Ringkasan beban & kontrol biaya perusahaan"
        icon={<CardSimIcon size={24} />}
        className="mt-8"
      />

      {/* STAT RINGKASAN */}
      <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4">

        <StatCard
          title="Total Bulan Ini"
          value={`Rp ${total.toLocaleString("id-ID")}`}
          icon={<TrendingDown size={18} />}
          color="red"
        />

        {categories.map((c: any) => (
          <StatCard
            key={c.name}
            title={c.name}
            value={`Rp ${Number(c.total).toLocaleString("id-ID")}`}
            icon={<Wallet size={18} />}
          />
        ))}

      </div>

      {/* LIST PENGELUARAN */}
      <GlassCard className="p-4">
        <div className="flex items-center justify-between mb-4">

          <div className="flex items-center gap-2 text-sm font-semibold">
            <ArrowDownCircle size={18} />
            Daftar Pengeluaran
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link href={`${base}/tambah`}>
              <ActionButton
                label="Pengeluaran"
                icon={<Plus size={20} />}
                variant="secondary"
              />
            </Link>
            <Link href={`${base}/recurring`}>
              <ActionButton
                label="Berulang"
                variant="outline"
                icon={<Repeat size={16} />}
              />
            </Link>
          </div>
        </div>
        <CartTable
          columns={columns}
          data={tableData}
          striped
          hoverable
        />

      </GlassCard>

      {/* MODAL DELETE */}
      <BaseModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Konfirmasi Hapus"
      >

        <div className="space-y-4">

          <p className="text-sm">
            Masukkan password <strong>owner</strong> untuk menghapus transaksi ini.
          </p>

          <TextInput
            type="password"
            label="Password Owner"
            placeholder="********"
            value={passwordInput}
            onChange={(v) => setPasswordInput(String(v))}
          />

          <div className="flex justify-end gap-2 pt-2">

            <ActionButton
              variant="outline"
              onClick={() => setOpenModal(false)}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="destructive"
              onClick={handleConfirmDelete}
            >
              Hapus Transaksi
            </ActionButton>

          </div>

        </div>

      </BaseModal>

    </div>
  );
}