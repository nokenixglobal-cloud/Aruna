//============================================================
// apps\web\app\dashboard\anggota-shu\shu\perhitungan\page.tsx
//============================================================

"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Calculator,
  ArrowLeft,
  PlayCircle,
  Lock,
  Eye,
  ShieldCheck,
  AlertTriangle, 
} from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import TotalsSection from "@/components/company/units/pos-penjualan/TotalsSection";
import CartTable, { TableColumn } from "@/components/company/units/pos-penjualan/CartTable";

/* =========================
 * TYPES
 * ========================= */
type SHUCalcRow = {
  id: string;
  anggota_id: string;
  nomor_anggota: string;
  nama_anggota: string;
  total_simpanan: number;
  bobot: number;
  nominal_shu: number;
};

/* =========================
 * PAGE
 * ========================= */
export default function SHUPerhitunganPage() {
  const router = useRouter();

  const [active, setActive] = useState<any>(null);
  const [shuRekap, setShuRekap] = useState<any>(null);
  const [rows, setRows] = useState<SHUCalcRow[]>([]);
  const [rat, setRat] = useState<any>(null);

  const rekapKosong = !shuRekap;
  const ratTerkunci = !!rat?.legal?.terkunci;
  const [showGenerateInfo, setShowGenerateInfo] = useState(false);

  /* =========================
   * TABLE
   * ========================= */
const columns: TableColumn<any>[] = [
  {
    key: "no",
    label: "No",
    width: "80px",
    align: "center",
    render: (_row, index) => index + 1,
  },
  {
    key: "nomor_anggota",
    label: "Nomor Anggota",
  },
  {
    key: "nama_anggota",
    label: "Nama Anggota",
  },
  {
    key: "total_simpanan",
    label: "Total Simpanan",
    align: "right",
    render: (row) =>
      `Rp ${Number(row.total_simpanan || 0).toLocaleString("id-ID")}`,
  },
  {
    key: "bobot",
    label: "Bobot",
    align: "right",
    render: (row) =>
      `${(Number(row.bobot || 0) * 100).toFixed(2)}%`,
  },
  {
    key: "nominal_shu",
    label: "Hak SHU",
    align: "right",
    render: (row) => (
      <span className="font-semibold text-emerald-600">
        Rp {Number(row.nominal_shu || 0).toLocaleString("id-ID")}
      </span>
    ),
  },
];

  /* =========================
   * FETCH RAT (LEGAL SOURCE)
   * ========================= */
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/active`, {
      credentials: "include",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then(setRat)
      .catch(() => setRat(null));
  }, []);

  /* =========================
   * FETCH SHU ACTIVE (LEGACY)
   * ========================= */
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/active`, {
      credentials: "include",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then(setActive)
      .catch(() => setActive(null));
  }, []);

  /* =========================
   * FETCH SHU REKAP
   * ========================= */
  useEffect(() => {
    if (!active?.dihitung_at) return;

    const tahun = new Date(active.dihitung_at).getFullYear();

    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu-rekap/${tahun}`,
      { credentials: "include" }
    )
      .then((r) => (r.ok ? r.json() : null))
      .then(setShuRekap)
      .catch(() => setShuRekap(null));
  }, [active?.dihitung_at]);

  /* =========================
   * FETCH SHU ANGGOTA
   * ========================= */
  useEffect(() => {
    if (!active?.id) return;

    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/anggota/${active.id}`,
      { credentials: "include" }
    )
      .then((r) => (r.ok ? r.json() : []))
      .then(setRows)
      .catch(() => setRows([]));
  }, [active?.id]);

  /* =========================
   * ACTIONS
   * ========================= */
  const handleGenerate = async () => {
    if (
      !active?.shu_pengaturan_id ||
      !active?.total_shu ||
      ratTerkunci
    )
      return;

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/generate`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shu_pengaturan_id: active.shu_pengaturan_id,
          total_shu: Number(active.total_shu),
        }),
      }
    );

    if (!res.ok) return;
    setActive(await res.json());
  };

  const handleLock = async () => {
    if (!active?.id || ratTerkunci) return;

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/lock`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shu_perhitungan_id: active.id,
        }),
      }
    );

    if (!res.ok) return;

    setActive((prev: any) =>
      prev ? { ...prev, status: "terkunci" } : prev
    );
  };

  /* =========================
   * RENDER
   * ========================= */
  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Perhitungan SHU"
        subtitle="Generate & kunci SHU periode berjalan"
        icon={<Calculator size={22} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={<ArrowLeft size={14} />}
            onClick={() => router.push("/dashboard/anggota-shu/shu")}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* RINGKASAN */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
<StatCard title="Periode" value={rat?.tahun_buku ?? "-"} />

<StatCard
  title="Total Anggota Aktif"
  value={rat?.jumlah_anggota_aktif ?? "-"}
/>

<StatCard
  title="Total SHU Dialokasikan"
  value={
    rat?.shu?.total
      ? `Rp ${Number(rat.shu.total).toLocaleString("id-ID")}`
      : "-"
  }
/>
        <StatCard
          title="Status Legal"
          value={
            ratTerkunci ? "RAT Terkunci" : "Belum Disahkan"
          }
        />
      </div>

      {/* KONTROL */}
      <GlassCard>
        <ActionBar
          title="Kontrol Perhitungan"
          subtitle="Proses membaca mutasi & simpanan anggota"
        />

        {rekapKosong && (
          <GlassCard className="border border-amber-300 bg-amber-50 dark:bg-amber-900/20">
            <ActionBar
              title="SHU Belum Siap Digenerate"
              subtitle="Pastikan laporan keuangan telah ditutup."
            />
          </GlassCard>
        )}

        <div className="flex flex-wrap gap-2 mt-4">
          <ActionButton
            icon={<PlayCircle />}
            disabled={false}
            onClick={() => {
              if (
                !active?.shu_pengaturan_id ||
                !active?.total_shu ||
                ratTerkunci ||
                !shuRekap
              ) {
                setShowGenerateInfo(true);
                return;
              }
              handleGenerate();
            }}
          >
            Generate SHU
          </ActionButton>

          <ActionButton
            variant="outline"
            icon={<Eye size={16} />}
            onClick={() =>
              router.push("/dashboard/anggota-shu/shu/per-anggota")
            }
          >
            Lihat Per Anggota
          </ActionButton>

          <ActionButton
            variant="danger"
            icon={<Lock />}
            disabled={active?.status === "terkunci" || ratTerkunci}
            onClick={handleLock}
          >
            Kunci SHU Periode Ini
          </ActionButton>
        </div>
      </GlassCard>

      {/* HASIL */}
      <GlassCard>
        <ActionBar title="Hasil Perhitungan SHU" />
        <CartTable
          columns={columns}
          data={rows}
          striped
          hoverable
          stickyHeader
        />
      </GlassCard>

      {/* VALIDASI */}
      <GlassCard>
        <TotalsSection
          items={[
            { label: "Sumber Data", value: "Mutasi & Simpanan" },
            { label: "Edit Manual", value: "Tidak Diizinkan" },
            { label: "Audit Trail", value: "Aktif" },
          ]}
        />
      </GlassCard>
        <BaseModal
          open={showGenerateInfo}
          onClose={() => setShowGenerateInfo(false)}
          title="Generate SHU Tidak Dapat Dilakukan"
          icon={<AlertTriangle className="text-yellow-500" />}
        >
          <p className="text-sm text-muted-foreground space-y-1">
            <span>Generate SHU belum dapat dilakukan karena:</span>
            <br />• RAT belum siap atau sudah disahkan
            <br />• Data SHU belum lengkap
            <br />• Rekap SHU belum tersedia
            <br /><br />
            Pastikan seluruh prasyarat terpenuhi sebelum generate.
          </p>
        </BaseModal>      
    </div>
  );
}