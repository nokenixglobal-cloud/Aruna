
//====================================================
// apps\web\app\dashboard\anggota-shu\anggota\page.tsx
//====================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Plus,
  Eye,
  Wallet,
  TrendingUp,
  UserCheck,
  Wallet2,
  Upload,
  Download,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StatCard from "@/components/ui/cards/StatCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TotalsSection from "@/components/company/units/pos-penjualan/TotalsSection";
import CartTable, { TableColumn } from "@/components/company/units/pos-penjualan/CartTable";

/* ================= TYPES ================= */

type AnggotaRow = {
  id: string;
  nomor_anggota: string; 
  nama: string;
  status: "Aktif" | "Pasif" | "Keluar";
  simpanan_pokok: number;
  simpanan_wajib: number;
  simpanan_sukarela: number;
  total_simpanan: number;
  shu_berjalan: number;
};

export default function AnggotaPage() {
  const router = useRouter();
  const [data, setData] = useState<AnggotaRow[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota`,
          { credentials: "include" }
        );

        if (!res.ok) {
          console.error("API error", res.status);
          setLoading(false);
          return;
        }

        const json = await res.json(); // ⬅️ INI YANG KURANG

        const result = Array.isArray(json)
          ? json
          : json.data || json.rows || [];

        const mapped: AnggotaRow[] = result.map((a: any) => ({
          id: a.id,
          nomor: a.nomor_anggota,
          nama: a.nama,
          status:
            a.status === "aktif"
              ? "Aktif"
              : a.status === "nonaktif"
              ? "Pasif"
              : "Keluar",
          simpanan_pokok: 0,
          simpanan_wajib: 0,
          simpanan_sukarela: 0,
          total_simpanan: Number(a.total_simpanan) || 0,
          shu_berjalan: 0,
        }));

        setData(mapped);
      } catch (e) {
        console.error("Fetch gagal:", e);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);


  /* ================= TABLE CONFIG ================= */

  const columns: TableColumn<AnggotaRow>[] = [
    { key: "nomor", label: "Nomor Anggota", width: "140px" },
    {
      key: "nama",
      label: "Nama Anggota",
      render: (row) => (
        <div className="font-medium text-slate-800 dark:text-slate-100">
          {row.nama}
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      align: "center",
      width: "120px",
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold
            ${
              row.status === "Aktif"
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                : row.status === "Pasif"
                ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                : "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
            }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: "total_simpanan",
      label: "Total Simpanan",
      align: "right",
      render: (row) => (
        <span className="font-semibold">
          Rp {row.total_simpanan.toLocaleString("id-ID")}
        </span>
      ),
    },
    {
      key: "shu_berjalan",
      label: "SHU Berjalan",
      align: "right",
      render: (row) => (
        <span className="font-medium text-emerald-600 dark:text-emerald-400">
          Rp {row.shu_berjalan.toLocaleString("id-ID")}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      width: "90px",
      align: "center",
      render: (row) => (
        <ActionButton
          size="sm"
          variant="ghost"
          icon={<Eye size={14} />}
          onClick={() =>
            router.push(`/dashboard/anggota-shu/anggota/${row.id}`)
          }
        >
          Detail
        </ActionButton>
      ),
    },
  ];

  /* ================= SUMMARY ================= */

  const totalAnggota = data.length;
  const anggotaAktif = data.filter((d) => d.status === "Aktif").length;
  const totalSimpanan = data.reduce((a, b) => a + b.total_simpanan, 0);
  const totalSHU = data.reduce((a, b) => a + b.shu_berjalan, 0);

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Anggota Koperasi"
        subtitle="Manajemen anggota, simpanan, dan SHU"
        icon={<Users size={24} />}
        className="mt-8"
      />

      {/* SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard 
          title="Total Anggota" 
          value={totalAnggota} icon={<Users 
          size={18} />} 
        />
        <StatCard 
          title="Anggota Aktif" 
          value={anggotaAktif} 
          icon={<UserCheck size={18} />} 
        />
        <StatCard 
          title="Total Simpanan" 
          value={`Rp ${totalSimpanan.toLocaleString("id-ID")}`} 
          icon={<Wallet size={18} />} 
        />
        
        <StatCard 
          title="Total SHU" 
          value={`Rp ${totalSHU.toLocaleString("id-ID")}`} 
          icon={<TrendingUp size={18} />} 
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          <ActionBar
            title="Daftar Anggota"
            subtitle="Data lengkap anggota koperasi"
            actions={
              <div className="flex flex-wrap items-center gap-8 w-full md:w-auto">
                <div className="flex-1 min-w-[240px] md:min-w-[320px] lg:min-w-[420px]">
                  <SearchInput placeholder="Cari anggota..." />
                </div>
                <div className="w-full sm:w-60">
                  <SearchableSelect
                    placeholder="Status"
                    options={[
                      { label: "Semua", value: "all" },
                      { label: "Aktif", value: "Aktif" },
                      { label: "Pasif", value: "Pasif" },
                      { label: "Keluar", value: "Keluar" },
                    ]}
                  />
                </div>
              </div>
            }
          />
        <GlassCard className="p-0">
          {/* 👉 TOMBOL DI SINI (SELALU TAMPIL) */}
          <div
            className="flex justify-end gap-2 p-4 border-b"
            onClick={(e) => e.stopPropagation()}
          >
          <ActionButton
            icon={Upload}
            variant="outline"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              router.push("/dashboard/anggota-shu/anggota/import");
            }}
          >
            Import
          </ActionButton>
          <ActionButton
            icon={Download}
            variant="outline"
            onClick={() =>
              router.push("/dashboard/anggota-shu/anggota/export")
            }
          >
            Export
          </ActionButton>

          <ActionButton
            icon={Upload}
            variant="outline"
            onClick={async () => {
              await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota/sync-customers`,
                {
                  method: "POST",
                  credentials: "include",
                }
              );
              alert("Sinkronisasi selesai");
            }}
          >
            Sinkronisasi
          </ActionButton>

          <ActionButton
            icon={Plus}
            variant="primary"
            onClick={() =>
              router.push("/dashboard/anggota-shu/anggota/tambah")
            }
          >
            Tambah Anggota
          </ActionButton>
        </div>

          {data.length === 0 && !loading ? (
            <div className="p-12 text-center text-slate-500">
              Belum ada anggota terdaftar.
            </div>
          ) : (
            <CartTable
              columns={columns}
              data={data}
              loading={loading}
              showIndex
              striped
              hoverable
              stickyHeader
              onRowClick={(row) =>
                router.push(`/dashboard/anggota-shu/anggota/${row.id}`)
              }
            />
          )}
        </GlassCard>
        </div>

        {/* RIGHT */}
        <div className="space-y-4">
          <GlassCard>
            <SummaryCard
              title="Pencairan SHU"
              description="Ringkasan pencairan periode berjalan"
              value="-"
              icon={<Wallet size={18} />}
            />
            <TotalsSection
              items={[
                { label: "Total SHU Tersedia", value: `Rp ${totalSHU.toLocaleString("id-ID")}` },
                { label: "Anggota Berhak", value: anggotaAktif.toString() },
              ]}
            />
            <div className="mt-4">
              <ActionButton
                icon={Wallet2}
                variant="secondary"
                className="w-50 justify-center"
                onClick={() =>
                  router.push("/dashboard/anggota-shu/pencairan")
                }
              >
                Proses Pencairan SHU
              </ActionButton>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
