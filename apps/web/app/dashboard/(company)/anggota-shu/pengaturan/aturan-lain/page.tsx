//===================================================================
// apps\web\app\dashboard\anggota-shu\pengaturan\aturan-lain\page.tsx
//===================================================================

"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Settings2,
  ArrowLeft,
  Save,
  ShieldCheck,
  Lock,
  Wallet,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TotalsSection from "@/components/company/units/pos-penjualan/TotalsSection";

export default function PengaturanSHULainnyaPage() {
  const router = useRouter();

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  const [companyId, setCompanyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
    

  const [config, setConfig] = useState({
    autoMasukSimpanan: true,
    bolehTarikTunai: false,
    minimalPencairan: "50000",

    anggotaMenunggakDapatSHU: false,
    autoPotongTunggakan: true,
    anggotaNonaktifIkut: false,

    pembulatanDesimal: "2",
    sisaPembulatanKe: "CADANGAN",

    autoLockSetelahDistribusi: true,
    butuhApprovalUnlock: true,
  });

  const setVal = (key: string, val: any) =>
    setConfig((prev) => ({ ...prev, [key]: val }));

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

  
useEffect(() => {
  if (!companyId) return;

  const loadConfig = async () => {
    const res = await fetch(
      `${API}/koperasi/pengaturan-lainnya`,
      { credentials: "include" }
    );

    if (!res.ok) return;

    const data = await res.json();

    setUpdatedAt(data?.updatedAt ?? data?.updated_at ?? null);

    setConfig({
      autoMasukSimpanan: data.autoMasukSimpanan,
      bolehTarikTunai: data.bolehTarikTunai,
      minimalPencairan: String(data.minimalPencairan ?? ""),

      anggotaMenunggakDapatSHU: data.anggotaMenunggakDapatSHU,
      autoPotongTunggakan: data.autoPotongTunggakan,
      anggotaNonaktifIkut: data.anggotaNonaktifIkut,

      pembulatanDesimal: String(data.pembulatanDesimal ?? "2"),
      sisaPembulatanKe: data.sisaPembulatanKe ?? "CADANGAN",

      autoLockSetelahDistribusi: data.autoLockSetelahDistribusi,
      butuhApprovalUnlock: data.butuhApprovalUnlock,
    });
  };

  loadConfig();
}, [companyId]);

  
const handleSave = async () => {
  if (!companyId) return;

  setLoading(true);

  const payload = {
    ...config,
    minimalPencairan: Number(config.minimalPencairan || 0),
    pembulatanDesimal: Number(config.pembulatanDesimal || 0),
  };

  try {
    const res = await fetch(
      `${API}/koperasi/pengaturan-lainnya`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) throw new Error();

    const saved = await res.json();
    setUpdatedAt(saved?.updatedAt ?? new Date().toISOString());

    alert("Pengaturan SHU Lainnya berhasil disimpan");
  } catch {
    alert("Gagal menyimpan pengaturan");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="px-2 pb-24 space-y-6">

<PageHeader
  title="Pengaturan Lainnya SHU"
  subtitle="Aturan operasional & perilaku distribusi SHU"
  icon={<Settings2 size={24} />}
  actions={
    <ActionButton
      variant="secondary"
      icon={<ArrowLeft size={14} />}
      onClick={() => router.push("/dashboard/anggota-shu/pengaturan")}
    >
      Kembali
    </ActionButton>
  }
/>


{/* ================= RINGKASAN PENGATURAN LAINNYA ================= */}
<GlassCard className="p-8">
  {/* Header */}
  <div className="flex items-center justify-between mb-8">
    {/* Left */}
    <div className="flex items-center gap-4">
      <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
        <Settings2 size={22} />
      </div>
      <div>
        <h3 className="text-xl font-bold text-slate-800 dark:text-white">
          Ringkasan Pengaturan Lainnya
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Aturan operasional, presisi, dan keamanan distribusi SHU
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

    {/* ================= DISTRIBUSI ================= */}
    <div className="group relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-6 transition-shadow hover:shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h4 className="font-semibold text-slate-800 dark:text-white">
          Mekanisme Distribusi
        </h4>
        <span className="text-xs px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium">
          Distribusi
        </span>
      </div>

      <TotalsSection
        items={[
          {
            label: "Masuk Simpanan",
            value: config.autoMasukSimpanan ? "Otomatis" : "Manual",
          },
          {
            label: "Tarik Tunai",
            value: config.bolehTarikTunai ? "Diizinkan" : "Tidak",
          },
          {
            label: "Minimal Pencairan",
            value: `Rp ${Number(config.minimalPencairan || 0).toLocaleString(
              "id-ID"
            )}`,
          },
        ]}
      />
    </div>

    {/* ================= PERLAKUAN ANGGOTA ================= */}
    <div className="group relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-6 transition-shadow hover:shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h4 className="font-semibold text-slate-800 dark:text-white">
          Perlakuan Anggota
        </h4>
        <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
          Kebijakan
        </span>
      </div>

      <TotalsSection
        items={[
          {
            label: "Anggota Menunggak",
            value: config.anggotaMenunggakDapatSHU
              ? "Tetap Dapat SHU"
              : "Tidak Dapat",
          },
          {
            label: "Potong Tunggakan",
            value: config.autoPotongTunggakan ? "Otomatis" : "Tidak",
          },
          {
            label: "Anggota Nonaktif",
            value: config.anggotaNonaktifIkut ? "Dihitung" : "Tidak",
          },
        ]}
      />
    </div>

    {/* ================= PRESISI & KEAMANAN ================= */}
    <div className="group relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-6 transition-shadow hover:shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h4 className="font-semibold text-slate-800 dark:text-white">
          Presisi & Keamanan
        </h4>
        <span className="text-xs px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium">
          Sistem
        </span>
      </div>

      <TotalsSection
        items={[
          {
            label: "Pembulatan",
            value: `${config.pembulatanDesimal} Desimal`,
          },
          {
            label: "Sisa Pembulatan",
            value: config.sisaPembulatanKe,
          },
          {
            label: "Auto Lock",
            value: config.autoLockSetelahDistribusi
              ? "Aktif"
              : "Tidak",
          },
          {
            label: "Approval Unlock",
            value: config.butuhApprovalUnlock
              ? "Wajib"
              : "Tidak",
          },
        ]}
      />
    </div>

  </div>
</GlassCard>



      {/* MEKANISME DISTRIBUSI */}
      <GlassCard>
        <ActionBar title="Mekanisme Distribusi" icon={<Wallet size={18} />} />

        <div className="grid md:grid-cols-2 gap-3 mt-4">
          <CheckboxFilterItem
            label="Otomatis Masuk Simpanan Sukarela"
            description="SHU langsung ditambahkan ke saldo anggota"
            checked={config.autoMasukSimpanan}
            onChange={(v) => setVal("autoMasukSimpanan", v)}
            variant="card"
          />

          <CheckboxFilterItem
            label="Boleh Dicairkan Tunai"
            description="Anggota dapat menarik SHU"
            checked={config.bolehTarikTunai}
            onChange={(v) => setVal("bolehTarikTunai", v)}
            variant="card"
          />

<TextInput
  label="Minimal Nominal Pencairan"
  prefix="Rp"
  placeholder="Contoh: 50.000"
  value={config.minimalPencairan}
  onChange={(v) => {
    const onlyNumber = String(v).replace(/\D/g, "");
    setVal("minimalPencairan", onlyNumber);
  }}
/>

        </div>
      </GlassCard>

      {/* PERLAKUAN ANGGOTA */}
      <GlassCard>
        <ActionBar title="Perlakuan Anggota" />

        <div className="grid md:grid-cols-2 gap-3 mt-4">
          <CheckboxFilterItem
            label="Anggota Menunggak Tetap Dapat SHU"
            checked={config.anggotaMenunggakDapatSHU}
            onChange={(v) => setVal("anggotaMenunggakDapatSHU", v)}
            variant="card"
          />

          <CheckboxFilterItem
            label="SHU Otomatis Potong Tunggakan"
            checked={config.autoPotongTunggakan}
            onChange={(v) => setVal("autoPotongTunggakan", v)}
            variant="card"
          />

          <CheckboxFilterItem
            label="Anggota Nonaktif Tetap Dihitung"
            checked={config.anggotaNonaktifIkut}
            onChange={(v) => setVal("anggotaNonaktifIkut", v)}
            variant="card"
          />
        </div>
      </GlassCard>

      {/* PEMBULATAN */}
      <GlassCard>
        <ActionBar title="Presisi & Pembulatan" />

        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <SearchableSelect
            label="Pembulatan Desimal"
            value={config.pembulatanDesimal}
            onChange={(v) => setVal("pembulatanDesimal", v)}
            options={[
              { label: "Tanpa Desimal", value: "0" },
              { label: "2 Desimal", value: "2" },
              { label: "3 Desimal", value: "3" },
            ]}
          />

          <SearchableSelect
            label="Sisa Pembulatan Masuk Ke"
            value={config.sisaPembulatanKe}
            onChange={(v) => setVal("sisaPembulatanKe", v)}
            options={[
              { label: "Cadangan", value: "CADANGAN" },
              { label: "Dana Sosial", value: "SOSIAL" },
            ]}
          />
        </div>
      </GlassCard>

      {/* LOCK & KEAMANAN */}
      <GlassCard>
        <ActionBar title="Lock & Keamanan" icon={<Lock size={18} />} />

        <div className="grid md:grid-cols-2 gap-3 mt-4">
          <CheckboxFilterItem
            label="Auto Lock Setelah Distribusi"
            checked={config.autoLockSetelahDistribusi}
            onChange={(v) => setVal("autoLockSetelahDistribusi", v)}
            variant="card"
          />

          <CheckboxFilterItem
            label="Butuh Approval Untuk Unlock"
            checked={config.butuhApprovalUnlock}
            onChange={(v) => setVal("butuhApprovalUnlock", v)}
            variant="card"
          />
        </div>
      </GlassCard>

      {/* VALIDASI */}
      <GlassCard>
        <ActionBar title="Validasi Sistem" icon={<ShieldCheck size={18} />} />

        <TotalsSection
          items={[
            { label: "Mode Sistem", value: "Operational Rules" },
            { label: "Audit Trail", value: "Aktif" },
            { label: "Terhubung ke Modul Simpanan", value: "Ya" },
          ]}
        />

        <div className="flex justify-end mt-4">
          <ActionButton icon={<Save size={16} />} onClick={handleSave}>
            Simpan Pengaturan Lainnya
          </ActionButton>
        </div>
      </GlassCard>

    </div>
  );
}