//===========================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\pengaturan\tahun-buku\page.tsx
//===========================================================================

//===========================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\pengaturan\tahun-buku\page.tsx
//===========================================================================

"use client";

import {
  Calendar,
  Save,
  ArrowLeft,
  ShieldCheck,
  Calculator,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import DatePicker from "@/components/ui/forms/DatePicker";
import TotalsSection from "@/components/ui/common/TotalsSection";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

export default function PengaturanTahunBukuPage() {
  const router = useRouter();

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  const [companyId, setCompanyId] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

const [config, setConfig] = useState({
  tanggalMulai: "",
  tanggalTutup: "",
  statusTahunBuku: "AKTIF" as "AKTIF" | "TUTUP",
  kunciTransaksi: false,
  shuTerikatTahunBuku: true,
  resetSaldoShuOtomatis: true,
});


  const setVal = (key: string, val: any) =>
    setConfig((prev) => ({ ...prev, [key]: val }));

  // ================= LOAD PROFILE =================
  useEffect(() => {
    const loadProfile = async () => {
      const res = await fetch(`${API}/auth/user/me`, {
        credentials: "include",
      });

      if (!res.ok) return;

      const profile = await res.json();

      const id =
        profile?.user?.company?.id ??
        profile?.user?.company_id ??
        null;

      setCompanyId(id);
    };

    loadProfile();
  }, []);

  // ================= LOAD CONFIG =================
  useEffect(() => {
    if (!companyId) return;

    const loadConfig = async () => {
      const res = await fetch(
        `${API}/koperasi/pengaturan-tahun-buku`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const data = await res.json();

      setUpdatedAt(data?.updated_at ?? data?.updatedAt ?? null);

      setConfig({
        tanggalMulai: data.tanggal_mulai,
        tanggalTutup: data.tanggal_tutup,
        statusTahunBuku: data.status_tahun_buku,
        kunciTransaksi: data.kunci_transaksi,
        shuTerikatTahunBuku: data.shu_terikat_tahun_buku,
        resetSaldoShuOtomatis: data.reset_saldo_shu_otomatis,
      });
    };

    loadConfig();
  }, [companyId]);

  // ================= SAVE =================
  const handleSave = async () => {
    if (!companyId) return;

    setLoading(true);

    const payload = {
      tanggal_mulai: config.tanggalMulai,
      tanggal_tutup: config.tanggalTutup,
      status_tahun_buku: config.statusTahunBuku,
      kunci_transaksi: config.kunciTransaksi,
      shu_terikat_tahun_buku: true,
      reset_saldo_shu_otomatis: true,
    };

    try {
      const res = await fetch(
        `${API}/koperasi/pengaturan-tahun-buku`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) throw new Error();

      const saved = await res.json();
      setUpdatedAt(saved?.updated_at ?? saved?.updatedAt ?? null);

      alert("Pengaturan Tahun Buku berhasil disimpan");
    } catch {
      alert("Gagal menyimpan pengaturan tahun buku");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Pengaturan Tahun Buku"
        subtitle="Siklus akuntansi dan periode SHU koperasi"
        icon={<Calendar size={24} />}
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

{/* ================= RINGKASAN TAHUN BUKU ================= */}
<GlassCard className="p-8">
  {/* Header */}
  <div className="flex items-center justify-between mb-8">
    {/* Left */}
    <div className="flex items-center gap-4">
      <div className="p-3 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
        <Calendar size={22} />
      </div>
      <div>
        <h3 className="text-xl font-bold text-slate-800 dark:text-white">
          Ringkasan Tahun Buku
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Periode akuntansi & status operasional koperasi
        </p>
      </div>
    </div>

    {/* Right */}
    <div className="text-right">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Terakhir diperbarui
      </p>
      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {updatedAt
          ? new Date(updatedAt).toLocaleString("id-ID", {
              dateStyle: "medium",
              timeStyle: "short",
            })
          : "-"}
      </p>
    </div>
  </div>

  {/* GRID */}
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">

    {/* ================= PERIODE ================= */}
    <div className="group relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-6 transition-shadow hover:shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h4 className="font-semibold text-slate-800 dark:text-white">
          Periode Tahun Buku
        </h4>
        <span className="text-xs px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium">
          Periode
        </span>
      </div>

      <TotalsSection
        items={[
          {
            label: "Tanggal Mulai",
            value: new Date(config.tanggalMulai).toLocaleDateString("id-ID"),
          },
          {
            label: "Tanggal Tutup",
            value: new Date(config.tanggalTutup).toLocaleDateString("id-ID"),
          },
        ]}
      />
    </div>

    {/* ================= STATUS ================= */}
    <div className="group relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-6 transition-shadow hover:shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h4 className="font-semibold text-slate-800 dark:text-white">
          Status Operasional
        </h4>
        <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
          Status
        </span>
      </div>

      <TotalsSection
        items={[
          {
            label: "Status Tahun Buku",
            value:
              config.statusTahunBuku === "AKTIF"
                ? "Aktif"
                : "Tutup Buku",
          },
          {
            label: "Kunci Transaksi",
            value: config.kunciTransaksi ? "Aktif" : "Tidak",
          },
        ]}
      />
    </div>

    {/* ================= INTEGRASI SHU ================= */}
    <div className="group relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-6 transition-shadow hover:shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h4 className="font-semibold text-slate-800 dark:text-white">
          Integrasi SHU
        </h4>
        <span className="text-xs px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium">
          SHU
        </span>
      </div>

      <TotalsSection
        items={[
          {
            label: "SHU Terikat Tahun Buku",
            value: config.shuTerikatTahunBuku ? "Ya" : "Tidak",
          },
          {
            label: "Reset Saldo SHU",
            value: config.resetSaldoShuOtomatis
              ? "Otomatis"
              : "Manual",
          },
        ]}
      />
    </div>

  </div>
</GlassCard>


      {/* ================= PERIODE ================= */}
      <GlassCard>
        <ActionBar title="Periode Tahun Buku" />
        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <DatePicker
            label="Tanggal Mulai Buku"
            value={config.tanggalMulai}
            onChange={(v) => setVal("tanggalMulai", v)}
          />
          <DatePicker
            label="Tanggal Tutup Buku"
            value={config.tanggalTutup}
            onChange={(v) => setVal("tanggalTutup", v)}
          />

          {/* STATUS */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Status Tahun Buku
            </label>
            <div className="flex gap-6">
              <CheckboxFilterItem
                label="Aktif"
                checked={config.statusTahunBuku === "AKTIF"}
                onChange={() =>
                  setVal("statusTahunBuku", "AKTIF")
                }
              />
              <CheckboxFilterItem
                label="Tutup Buku"
                checked={config.statusTahunBuku === "TUTUP"}
                onChange={() =>
                  setVal("statusTahunBuku", "TUTUP")
                }
              />
            </div>
          </div>

          {/* KUNCI */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Kunci Transaksi Setelah Tutup
            </label>
            <div className="flex gap-6">
              <CheckboxFilterItem
                label="Ya"
                checked={config.kunciTransaksi}
                onChange={() => setVal("kunciTransaksi", true)}
              />
              <CheckboxFilterItem
                label="Tidak"
                checked={!config.kunciTransaksi}
                onChange={() => setVal("kunciTransaksi", false)}
              />
            </div>
          </div>
        </div>
      </GlassCard>

      {/* ================= INTEGRASI SHU ================= */}
      <GlassCard>
        <ActionBar title="Integrasi SHU" icon={<Calculator size={22} />} />
        <TotalsSection
          items={[
            {
              label: "Periode SHU Terikat",
              value: "Tahun Buku Aktif",
            },
            {
              label: "Reset Saldo SHU Tahunan",
              value: "Otomatis",
            },
          ]}
        />
      </GlassCard>

      {/* ================= SIMPAN ================= */}
      <GlassCard>
        <ActionBar title="Validasi Sistem" icon={<ShieldCheck size={22} />} />
        <div className="flex justify-end mt-4">
          <ActionButton
            icon={<Save size={16} />}
            onClick={handleSave}
            loading={loading}
          >
            Simpan Tahun Buku
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}
