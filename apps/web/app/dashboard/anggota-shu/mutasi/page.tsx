//============================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\mutasi\page.tsx
//============================================================

"use client";

import { useState, useEffect } from "react";
import {
  Repeat,
  UserPlus,
  UserMinus,
  UserCog,
  HandCoins,
} from "lucide-react";

import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import StatusPill from "@/components/ui/common/StatusPill";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";
import CartTable, { TableColumn } from "@/components/ui/tables/CartTable";

type MutasiType = "MASUK" | "KELUAR" | "PERUBAHAN_STATUS";

type MutasiRow = {
  id: string;
  tanggal: string;
  anggota: string;
  jenis: string;
  status: string;
  dampak_shu: number;
  dibuat_oleh: string;
};

/* =========================
 * PAGE
 * ========================= */
export default function MutasiAnggotaPage() {
  const router = useRouter();
  const [jenisMutasi, setJenisMutasi] = useState<MutasiType | null>(null);
  const [mutasiData, setMutasiData] = useState<MutasiRow[]>([]);
  const [search, setSearch] = useState("");

  const [selectedAnggotaId, setSelectedAnggotaId] = useState<string | null>(null);
  const [statusSaatIni, setStatusSaatIni] = useState<
    "aktif" | "pasif" | "keluar" | undefined
  >(undefined);

  const [statusSesudah, setStatusSesudah] = useState<
    "aktif" | "pasif" | "keluar" | undefined
  >(undefined);

  /* =========================
   * TABLE
   * ========================= */
  const columns: TableColumn<MutasiRow>[] = [
    { key: "nomor_mutasi", label: "No. Mutasi", width: "180px" },
    {
      key: "tanggal",
      label: "Tanggal",
      width: "160px",
      render: (row) =>
        new Date(row.tanggal).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        }),
    },
    { key: "anggota", label: "Anggota" },
    { key: "jenis", label: "Jenis Mutasi", width: "180px" },
    {
      key: "status",
      label: "Status Approval",
      width: "180px",
      render: (row) => (
        <StatusPill status={row.status} />
      ),
    },
    {
      key: "dampak_shu",
      label: "Dampak SHU",
      align: "right",
      render: (row) => (
        <span className="font-medium">
          Rp {row.dampak_shu.toLocaleString("id-ID")}
        </span>
      ),
    },
    { key: "dibuat_oleh", label: "Dibuat Oleh" },
  ];

  /* =========================
   * SUMMARY
   * ========================= */
  const [summary, setSummary] = useState<{
    total_simpanan: number;
    shu_berjalan: number;
  } | null>(null);

  useEffect(() => {
    if (!selectedAnggotaId) {
      setSummary(null);
      return;
    }

    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota/${selectedAnggotaId}/summary-shu`,
      { credentials: "include" }
    )
      .then((r) => r.json())
      .then(setSummary)
      .catch(() => setSummary(null));
  }, [selectedAnggotaId]);

  useEffect(() => {
    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota-mutasi`,
      { credentials: "include" }
    )
      .then((r) => r.json())
      .then(setMutasiData)
      .catch(() => setMutasiData([]));
  }, []);


const filteredData = mutasiData.filter((row) => {
  const q = search.toLowerCase();

  return (
    row.id.toLowerCase().includes(q) ||
    row.anggota.toLowerCase().includes(q) ||
    row.jenis.toLowerCase().includes(q) ||
    row.status.toLowerCase().includes(q) ||
    row.dibuat_oleh.toLowerCase().includes(q)
  );
});

  /* =========================
   * RENDER
   * ========================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Mutasi Anggota"
        subtitle="Kelola mutasi masuk, keluar, dan perubahan status anggota"
        icon={<Repeat size={20} />}
        className="mt-8"
      />

      {/* PILIH JENIS MUTASI */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <InteractiveCard
          title="Anggota Masuk"
          description="Registrasi dan aktivasi anggota baru"
          icon={<UserPlus />}
          onClick={() =>
            router.push("/dashboard/anggota-shu/mutasi/mutasi-masuk")
          }
        />

        <InteractiveCard
          title="Anggota Keluar"
          description="Penonaktifan anggota & finalisasi SHU"
          icon={<UserMinus />}
          onClick={() =>
            router.push("/dashboard/anggota-shu/mutasi/mutasi-keluar")
          }
        />
        <InteractiveCard
          title="Perubahan Status"
          description="Aktif ↔ Pasif ↔ Keluar"
          icon={<UserCog />}
          onClick={() =>
            router.push("/dashboard/anggota-shu/mutasi/perubahan-status")
          }
        />
        <InteractiveCard
          title="Penarikan Simpanan"
          description="Penarikan simpanan pokok & wajib sebelum keluar"
          icon={<HandCoins />}
          onClick={() =>
            router.push("/dashboard/anggota-shu/mutasi/penarikan-simpanan")
          }
        />
      </div>


      {/* RIWAYAT MUTASI */}
      <GlassCard className="p-0 overflow-hidden">
        <div className="px-4 pt-4 pb-2 border-b">
          <ActionBar
            title="Riwayat Mutasi"
            subtitle="Log transaksi mutasi anggota"
            actions={
              <div className="flex gap-2">
                <div className="min-w-[420px]">
                  <TextInput
                    placeholder="Cari transaksi..."
                    value={search}
                    onChange={(v) => setSearch(v as string)}
                  />
                </div>

                <div className="w-[180px]">
                  <SelectDropdown
                    placeholder="Status"
                    options={[
                      { label: "Semua", value: "all" },
                      { label: "Disetujui", value: "approved" },
                      { label: "Menunggu", value: "pending" },
                    ]}
                  />
                </div>
              </div>
            }
          />
        </div>
        <div className="px-4 pb-5 pt-3">
          {mutasiData.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              Belum ada riwayat mutasi anggota
            </div>
          ) : (
            <CartTable
              columns={columns}
              data={filteredData}
              showIndex
              striped
              hoverable
              stickyHeader
            />
          )}
        </div>
      </GlassCard>
    </div>
  );
}
