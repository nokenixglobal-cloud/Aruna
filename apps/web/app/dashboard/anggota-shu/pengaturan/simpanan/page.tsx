//=========================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\pengaturan\simpanan\page.tsx
//=========================================================================

"use client";

import { useState, useEffect } from "react";
import {
  Wallet,
  Save,
  ArrowLeft,
  ShieldCheck,
  Settings,
  Percent,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import TextInput from "@/components/ui/forms/TextInput";
import TotalsSection from "@/components/ui/common/TotalsSection";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

export default function PengaturanSimpananPage() {
  const router = useRouter();
  
  const formatRupiah = (val: string) => {
    const number = val.replace(/\D/g, "");
    return number.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };
  const [configUpdatedAt, setConfigUpdatedAt] = useState<string | null>(null);

  const [config, setConfig] = useState({
    simpananPokok: "",
    simpananWajib: "",

    sukarelaAktif: true,
    berjangkaAktif: true,
    saldoMengendap: "",
    tarikSukarela: true,

    dendaTelat: "2",
    autoPotongSHU: true,

    // === BUNGA & JASA MODAL ===
    bungaSukarela: "",
    jasaModalPokok: "",
    periodeBunga: "",
  });

  const setVal = (key: string, value: any) =>
    setConfig((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    try {
      const payload = {
        tahun_buku: new Date().getFullYear(),

        simpanan_pokok: Number(config.simpananPokok.replace(/\./g, "")) || 0,
        simpanan_wajib: Number(config.simpananWajib.replace(/\./g, "")) || 0,

        sukarela_aktif: config.sukarelaAktif,
        berjangka_aktif: config.berjangkaAktif,
        saldo_mengendap:
          Number(config.saldoMengendap.replace(/\./g, "")) || 0,
        tarik_sukarela: config.tarikSukarela,

        bunga_sukarela: Number(config.bungaSukarela) || 0,
        jasa_modal_pokok: Number(config.jasaModalPokok) || 0,
        periode_bunga: Number(config.periodeBunga) || 12,

        denda_telat: Number(config.dendaTelat) || 0,
        auto_potong_shu: config.autoPotongSHU,
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/pengaturan-simpanan`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        throw new Error("Gagal menyimpan pengaturan.");
      }

      alert("Pengaturan berhasil disimpan ✅");
      router.replace("/dashboard/anggota-shu/pengaturan");
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat menyimpan ❌");
    }
  };

  useEffect(() => {
    async function loadPengaturan() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/koperasi/pengaturan-simpanan`,
          {
            credentials: "include",
          }
        );

        if (!res.ok) return;

        const data = await res.json();
        if (!data) return;

        setConfig({
          simpananPokok: data.simpanan_pokok
            ? Number(data.simpanan_pokok).toLocaleString("id-ID")
            : "",
          simpananWajib: data.simpanan_wajib
            ? Number(data.simpanan_wajib).toLocaleString("id-ID")
            : "",

          sukarelaAktif: data.sukarela_aktif,
          berjangkaAktif: data.berjangka_aktif,
          saldoMengendap: data.saldo_mengendap
            ? Number(data.saldo_mengendap).toLocaleString("id-ID")
            : "",
          tarikSukarela: data.tarik_sukarela,

          dendaTelat: data.denda_telat?.toString() || "0",
          autoPotongSHU: data.auto_potong_shu,

          bungaSukarela: data.bunga_sukarela?.toString() || "",
          jasaModalPokok: data.jasa_modal_pokok?.toString() || "",
          periodeBunga: data.periode_bunga?.toString() || "",
        });
    setConfigUpdatedAt(data.updated_at || data.created_at);
      } catch (err) {
        console.error("Gagal load pengaturan:", err);
      }
    }

    loadPengaturan();
  }, []);

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Control Center Simpanan"
        subtitle="Pengaturan kebijakan simpanan, bunga & disiplin finansial anggota"
        icon={<Wallet size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={<ArrowLeft size={14} />}
            onClick={() =>
              router.push("/dashboard/anggota-shu/pengaturan")
            }
          >
            Kembali
          </ActionButton>
        }
      />

{/* ================= RINGKASAN PENGATURAN SIMPANAN ================= */}
<GlassCard className="p-8">

  {/* Header */}
  <div className="flex items-center justify-between mb-8">
    {/* Left: Icon + Title */}
    <div className="flex items-center gap-4">
      <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
        <Wallet size={22} />
      </div>
      <div>
        <h3 className="text-xl font-bold text-slate-800 dark:text-white">
          Ringkasan Pengaturan Simpanan
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Monitoring kebijakan nominal, bunga & disiplin finansial koperasi
        </p>
      </div>
    </div>

    {/* Right: Timestamp */}
    <div className="text-right">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Terakhir diperbarui
      </p>
      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {configUpdatedAt
          ? new Date(configUpdatedAt).toLocaleString("id-ID", {
              dateStyle: "medium",
              timeStyle: "short",
            })
          : "-"}
      </p>
    </div>
  </div>


  {/* GRID */}
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">

    {/* ================= SIMPANAN WAJIB ================= */}
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-6 hover:shadow-lg transition-shadow duration-300">

      <h4 className="font-semibold text-slate-800 dark:text-white text-base mb-4">
        Simpanan Pokok & Wajib
      </h4>

      <TotalsSection
        items={[
          {
            label: "Simpanan Pokok",
            value: config.simpananPokok
              ? `Rp ${config.simpananPokok}`
              : "-",
          },
          {
            label: "Simpanan Wajib / Bulan",
            value: config.simpananWajib
              ? `Rp ${config.simpananWajib}`
              : "-",
          },
          {
            label: "Saldo Mengendap",
            value: config.saldoMengendap
              ? `Rp ${config.saldoMengendap}`
              : "-",
          },
        ]}
      />
    </div>

    {/* ================= SIMPANAN OPSIONAL ================= */}
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-6 hover:shadow-lg transition-shadow duration-300">

      <h4 className="font-semibold text-slate-800 dark:text-white text-base mb-4">
        Simpanan Opsional
      </h4>

      <TotalsSection
        items={[
          {
            label: "Simpanan Sukarela",
            value: config.sukarelaAktif ? "Aktif" : "Nonaktif",
          },
          {
            label: "Simpanan Berjangka",
            value: config.berjangkaAktif ? "Aktif" : "Nonaktif",
          },
          {
            label: "Penarikan Sukarela",
            value: config.tarikSukarela ? "Diizinkan" : "Terkunci",
          },
        ]}
      />
    </div>

    {/* ================= BUNGA & ATURAN ================= */}
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-6 hover:shadow-lg transition-shadow duration-300">

      <h4 className="font-semibold text-slate-800 dark:text-white text-base mb-4">
        Bunga & Disiplin Finansial
      </h4>

      <TotalsSection
        items={[
          {
            label: "Bunga Sukarela",
            value: config.bungaSukarela
              ? `${config.bungaSukarela}% / Tahun`
              : "-",
          },
          {
            label: "Jasa Modal Pokok",
            value: config.jasaModalPokok
              ? `${config.jasaModalPokok}%`
              : "-",
          },
          {
            label: "Denda Telat",
            value: config.dendaTelat
              ? `${config.dendaTelat}%`
              : "-",
          },
        ]}
      />
    </div>

  </div>
</GlassCard>


      {/* SIMPANAN POKOK & WAJIB */}
      <GlassCard>
        <ActionBar
          title="Simpanan Pokok & Wajib"
          icon={<Settings size={22} />}
        />
        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <TextInput
            label="Nominal Simpanan Pokok"
            value={config.simpananPokok}
            onChange={(val) =>
              setVal("simpananPokok", formatRupiah(String(val)))
            }
            placeholder="500.000"
            className="placeholder:text-gray-400"
          />
          <TextInput
            label="Nominal Simpanan Wajib / Bulan"
            value={config.simpananWajib}
            onChange={(val) =>
              setVal("simpananWajib", formatRupiah(String(val)))
            }
            placeholder="100.000"
            className="placeholder:text-gray-400"
          />
        </div>
      </GlassCard>

      {/* SIMPANAN OPSIONAL */}
      <GlassCard>
        <ActionBar title="Simpanan Opsional" />
        <div className="grid md:grid-cols-2 gap-3 mt-4">
          <CheckboxFilterItem
            label="Aktifkan Simpanan Sukarela"
            description="Anggota boleh menabung bebas"
            checked={config.sukarelaAktif}
            onChange={(v) => setVal("sukarelaAktif", v)}
          />

          <CheckboxFilterItem
            label="Aktifkan Simpanan Berjangka"
            description="Tabungan dengan tenor tertentu"
            checked={config.berjangkaAktif}
            onChange={(v) => setVal("berjangkaAktif", v)}
          />

          <TextInput
            label="Minimal Saldo Mengendap"
            value={config.saldoMengendap}
            onChange={(val) =>
              setVal("saldoMengendap", formatRupiah(String(val)))
            }
            placeholder="100.000"
            className="placeholder:text-gray-400"
          />

          <CheckboxFilterItem
            label="Izinkan Penarikan Simpanan Sukarela"
            description="Jika nonaktif, dana terkunci"
            checked={config.tarikSukarela}
            onChange={(v) => setVal("tarikSukarela", v)}
          />
        </div>
      </GlassCard>

      {/* BUNGA & JASA MODAL */}
      <GlassCard>
        <ActionBar
          title="Bunga & Jasa Modal"
          icon={<Percent size={22} />}
        />
        <div className="grid md:grid-cols-3 gap-4 mt-4">
          <TextInput
            label="Bunga Simpanan Sukarela (%) / Tahun"
            value={config.bungaSukarela}
            onChange={(val) => setVal("bungaSukarela", val)}
            placeholder="0"
            className="placeholder:text-gray-400"            
          />

          <TextInput
            label="Jasa Modal Simpanan Pokok (%)"
            value={config.jasaModalPokok}
            onChange={(val) => setVal("jasaModalPokok", val)}
            placeholder="0"
            className="placeholder:text-gray-400"              
          />

          <TextInput
            label="Periode Perhitungan (bulan)"
            value={config.periodeBunga}
            onChange={(val) => setVal("periodeBunga", val)}
            placeholder="12"
            className="placeholder:text-gray-400"              
          />
        </div>
      </GlassCard>

      {/* ATURAN FINANSIAL */}
      <GlassCard>
        <ActionBar
          title="Disiplin & Aturan Finansial"
          icon={<ShieldCheck size={22} />}
        />
        <div className="grid md:grid-cols-2 gap-3 mt-4">
          <TextInput
            label="Denda Telat Simpanan (%)"
            value={config.dendaTelat}
            onChange={(val) => setVal("dendaTelat", val)}
            placeholder="0"
            className="placeholder:text-gray-400"              
          />

          <CheckboxFilterItem
            label="Auto Potong SHU untuk Tunggakan"
            description="Sistem otomatis menutup tunggakan"
            checked={config.autoPotongSHU}
            onChange={(v) => setVal("autoPotongSHU", v)}
          />
        </div>
      </GlassCard>

      {/* VALIDASI */}
      <GlassCard>
        <ActionBar
          title="Validasi Sistem"
          icon={<ShieldCheck size={22} />}
        />
        <TotalsSection
          items={[
            { label: "Berlaku Untuk", value: "Semua Anggota" },
            { label: "Audit Trail", value: "Aktif" },
            { label: "Periode Bunga", value: `${config.periodeBunga} Bulan` },
          ]}
        />
        <div className="flex justify-end mt-4">
          <ActionButton icon={<Save size={22} />} onClick={handleSave}>
            Simpan Semua Pengaturan
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}