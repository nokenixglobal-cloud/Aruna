//=======================================================================
// ARUNA TITAN – Finance Simpanan (FINAL • ENTERPRISE MODE)
//=======================================================================

"use client";

import { useRouter } from "next/navigation";
import {
  PiggyBank,
  Wallet,
  HandCoins,
  CalendarClock,
  ChevronDown,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import CartTable, { TableColumn } from "@/components/ui/tables/CartTable";

/* =====================================================
 * TYPES
 * ===================================================== */

type SimpananRow = {
  kode: string;
  nama: string;
  jenis: string;
  tanggal: string;
  status: "Aktif" | "Lunas";
  jumlah: number;
};

/* =====================================================
 * PAGE
 * ===================================================== */

export default function FinanceSimpananPage() {
  const router = useRouter();

  /* =========================
   * TABLE CONFIG
   * ========================= */

  const columns: TableColumn<SimpananRow>[] = [
    {
      key: "kode",
      label: "ID Anggota",
      width: "140px",
    },
    {
      key: "nama",
      label: "Nama Anggota",
    },
    {
      key: "jenis",
      label: "Jenis Simpanan",
      align: "center",
      width: "160px",
    },
    {
      key: "tanggal",
      label: "Tanggal",
      align: "center",
      width: "140px",
    },
    {
      key: "status",
      label: "Status",
      align: "center",
      width: "120px",
      render: (row) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium
            ${
              row.status === "Aktif"
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                : "bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-300"
            }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: "jumlah",
      label: "Jumlah",
      align: "right",
      width: "160px",
      render: (row) => (
        <span className="font-medium">
          Rp {row.jumlah.toLocaleString("id-ID")}
        </span>
      ),
    },
  ];

  const data: SimpananRow[] = [
    {
      kode: "AGT-0012",
      nama: "Andi Saputra",
      jenis: "Simpanan Wajib",
      tanggal: "12-09-2025",
      status: "Aktif",
      jumlah: 150_000,
    },
    {
      kode: "AGT-0045",
      nama: "Maria Lestari",
      jenis: "Simpanan Sukarela",
      tanggal: "10-09-2025",
      status: "Aktif",
      jumlah: 500_000,
    },
    {
      kode: "AGT-0078",
      nama: "Budi Santoso",
      jenis: "Simpanan Pokok",
      tanggal: "01-01-2025",
      status: "Lunas",
      jumlah: 500_000,
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Simpanan"
        subtitle="Kelola dan pantau seluruh simpanan anggota"
        icon={<PiggyBank size={16} />}
        gradient
        className="mt-3"
        actions={
          <div className="flex flex-wrap gap-2">
            <ActionButton
              size="sm"
              icon={<Wallet size={14} />}
              onClick={() =>
                router.push("/dashboard/bidang-usaha/finance/simpanan/pokok")
              }
            >
              Simpanan Pokok
            </ActionButton>

            <ActionButton
              size="sm"
              variant="secondary"
              icon={<PiggyBank size={14} />}
              onClick={() =>
                router.push("/dashboard/bidang-usaha/finance/simpanan/wajib")
              }
            >
              Simpanan Wajib
            </ActionButton>

            <ActionButton
              size="sm"
              variant="outline"
              icon={<HandCoins size={14} />}
              onClick={() =>
                router.push("/dashboard/bidang-usaha/finance/simpanan/sukarela")
              }
            >
              Simpanan Sukarela
            </ActionButton>

            <ActionButton
              size="sm"
              variant="ghost"
              icon={<CalendarClock size={14} />}
              onClick={() =>
                router.push("/dashboard/bidang-usaha/finance/simpanan/berkala")
              }
            >
              Simpanan Berkala
            </ActionButton>
          </div>
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          icon={PiggyBank}
          label="Total Simpanan"
          value="Rp 5,1 M"
          accent="emerald"
        />
        <SummaryCard
          icon={Wallet}
          label="Simpanan Pokok"
          value="Rp 1,2 M"
          accent="indigo"
        />
        <SummaryCard
          icon={PiggyBank}
          label="Simpanan Wajib"
          value="Rp 2,4 M"
          accent="blue"
        />
        <SummaryCard
          icon={HandCoins}
          label="Simpanan Sukarela"
          value="Rp 1,5 M"
          accent="cyan"
        />
      </div>

      {/* ================= DATA TABLE ================= */}
      <GlassCard>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
          <h3 className="font-semibold text-gray-700 dark:text-gray-200">
            Data Simpanan Anggota
          </h3>

          <SelectDropdown
            placeholder="Filter Jenis Simpanan"
            icon={<ChevronDown size={14} />}
            options={[
              { label: "Semua Simpanan", value: "all" },
              { label: "Simpanan Pokok", value: "pokok" },
              { label: "Simpanan Wajib", value: "wajib" },
              { label: "Simpanan Sukarela", value: "sukarela" },
              { label: "Simpanan Berkala", value: "berkala" },
            ]}
          />
        </div>

        <CartTable<SimpananRow>
          columns={columns}
          data={data}
          showIndex
          striped
          hoverable
          stickyHeader
        />
      </GlassCard>
    </div>
  );
}
