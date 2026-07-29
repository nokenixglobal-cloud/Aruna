//============================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\pengaturan\keanggotaan\page.tsx
//============================================================================

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Users, ShieldCheck, Clock, Save, ArrowLeft, UserCheck } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import ActionBar from "@/components/ui/common/ActionBar";
import TextInput from "@/components/ui/forms/TextInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import TotalsSection from "@/components/ui/common/TotalsSection";

export default function PengaturanKeanggotaanPage() {
  const router = useRouter();

  const setVal = (key: string, val: any) =>
    setConfig((prev) => ({ ...prev, [key]: val }));
  const [configUpdatedAt, setConfigUpdatedAt] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);

  const [config, setConfig] = useState({
    autoApproveAnggota: false,
    wajibVerifikasiIdentitas: true,
    wajibUploadDokumen: true,

    autoGenerateNomor: true,
    gunakanTahun: true,
    pakaiBulan: false,

    prefixNomor: "",
    kodeKoperasi: "",
    separator: "",

    panjangUrutan: "",
    nomorTerakhir: "",

    masaAktifBulan: "",
    autoNonaktifJikaNunggak: true,
    batasTunggakanBulan: "",
    izinkanReaktivasi: true,
  });

useEffect(() => {
  const loadData = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/pengaturan-anggota`,
        { credentials: "include" }
      );

      if (!res.ok) {
        const text = await res.text();
        console.error("Response error:", res.status, text);
        return;
      }

      const data = await res.json();
      if (!data) return;
      setConfigUpdatedAt(data.updated_at || null);

      setConfig({
        autoApproveAnggota: data.auto_approve_anggota ?? false,
        wajibVerifikasiIdentitas: data.wajib_verifikasi_identitas ?? true,
        wajibUploadDokumen: data.wajib_upload_dokumen ?? true,

        autoGenerateNomor: data.auto_generate_nomor ?? true,
        gunakanTahun: data.gunakan_tahun ?? true,
        pakaiBulan: data.pakai_bulan ?? false,

        prefixNomor: data.prefix_nomor ?? "",
        kodeKoperasi: data.kode_koperasi ?? "",
        separator: data.separator ?? "",

        panjangUrutan: data.panjang_urutan?.toString() ?? "",
        nomorTerakhir: data.nomor_terakhir?.toString() ?? "",

        masaAktifBulan: data.masa_aktif_bulan?.toString() ?? "",
        autoNonaktifJikaNunggak:
          data.auto_nonaktif_jika_nunggak ?? true,
        batasTunggakanBulan:
          data.batas_tunggakan_bulan?.toString() ?? "",
        izinkanReaktivasi: data.izinkan_reaktivasi ?? true,
      });
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  loadData();
}, []);



const handleSave = async () => {
  try {
    setLoading(true);

    const payload = {
      auto_approve_anggota: config.autoApproveAnggota,
      wajib_verifikasi_identitas: config.wajibVerifikasiIdentitas,
      wajib_upload_dokumen: config.wajibUploadDokumen,

      auto_generate_nomor: config.autoGenerateNomor,
      gunakan_tahun: config.gunakanTahun,
      pakai_bulan: config.pakaiBulan,

      prefix_nomor: config.prefixNomor || null,
      kode_koperasi: config.kodeKoperasi || null,
      separator: config.separator || null,

      panjang_urutan: Number(config.panjangUrutan) || 0,
      nomor_terakhir: Number(config.nomorTerakhir) || 0,

      masa_aktif_bulan: Number(config.masaAktifBulan) || null,
      auto_nonaktif_jika_nunggak: config.autoNonaktifJikaNunggak,
      batas_tunggakan_bulan: Number(config.batasTunggakanBulan) || null,
      izinkan_reaktivasi: config.izinkanReaktivasi,
    };

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/pengaturan-anggota`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) throw new Error("Gagal menyimpan");

    alert("Pengaturan berhasil disimpan");
  } catch (err) {
    alert("Terjadi kesalahan saat menyimpan");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Control Center Keanggotaan"
        subtitle="Pengaturan siklus hidup & validasi status anggota koperasi"
        icon={<Users size={24} />}
        className="mt-8"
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

{/* ================= RINGKASAN PENGATURAN ANGGOTA ================= */}
<GlassCard className="p-8">

  {/* Header */}
  <div className="flex items-center justify-between mb-8">
    <div className="flex items-center gap-4">
      <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
        <Users size={22} />
      </div>
      <div>
        <h3 className="text-xl font-bold text-slate-800 dark:text-white">
          Ringkasan Pengaturan Keanggotaan
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Monitoring status registrasi, penomoran, dan siklus keanggotaan
        </p>
      </div>
    </div>
    
    {/* Timestamp */}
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

    {/* ================= REGISTRASI ================= */}
    <div className="group relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-6 flex flex-col transition-shadow duration-300 hover:shadow-lg">

      <div className="flex items-center justify-between mb-6">
        <h4 className="font-semibold text-slate-800 dark:text-white text-base">
          Registrasi Anggota
        </h4>
        <span className="text-xs px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium">
          Validasi
        </span>
      </div>

      <div className="space-y-4 flex-grow">

        <TotalsSection
          items={[
            {
              label: "Auto Approve",
              value: config.autoApproveAnggota ? "Aktif" : "Manual",
            },
            {
              label: "Verifikasi Identitas",
              value: config.wajibVerifikasiIdentitas ? "Wajib" : "Tidak",
            },
            {
              label: "Upload Dokumen",
              value: config.wajibUploadDokumen ? "Wajib" : "Opsional",
            },
          ]}
        />

      </div>
    </div>

    {/* ================= PENOMORAN ================= */}
    <div className="group relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-6 flex flex-col transition-shadow duration-300 hover:shadow-lg">

      <div className="flex items-center justify-between mb-6">
        <h4 className="font-semibold text-slate-800 dark:text-white text-base">
          Format Nomor Anggota
        </h4>
        <span className="text-xs px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 font-medium">
          Sistem
        </span>
      </div>

      <div className="space-y-4 flex-grow">

        <TotalsSection
          items={[
            {
              label: "Mode",
              value: config.autoGenerateNomor ? "Otomatis" : "Manual",
            },
            {
              label: "Format",
              value: [
                config.prefixNomor,
                config.kodeKoperasi,
                config.pakaiBulan ? "MM" : "",
                config.gunakanTahun ? "YYYY" : "",
                config.panjangUrutan ? "0000" : "",
              ]
                .filter(Boolean)
                .join(config.separator || ""),
            },
          ]}
        />

      </div>
    </div>

    {/* ================= STATUS ================= */}
    <div className="group relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-6 flex flex-col transition-shadow duration-300 hover:shadow-lg">

      <div className="flex items-center justify-between mb-6">
        <h4 className="font-semibold text-slate-800 dark:text-white text-base">
          Siklus Status Anggota
        </h4>
        <span className="text-xs px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium">
          Lifecycle
        </span>
      </div>

      <div className="space-y-4 flex-grow">

        <TotalsSection
          items={[
            {
              label: "Masa Aktif",
              value: config.masaAktifBulan
                ? `${config.masaAktifBulan} Bulan`
                : "-",
            },
            {
              label: "Auto Nonaktif",
              value: config.autoNonaktifJikaNunggak
                ? `> ${config.batasTunggakanBulan || 0} Bulan`
                : "Tidak Aktif",
            },
            {
              label: "Reaktivasi",
              value: config.izinkanReaktivasi ? "Diizinkan" : "Tidak",
            },
          ]}
        />

      </div>
    </div>

  </div>
</GlassCard>

      {/* REGISTRASI */}
      <GlassCard>
        <ActionBar title="Aturan Registrasi Anggota" icon={<UserCheck size={22} />} />
        <div className="grid md:grid-cols-3 gap-3 mt-4">

          <CheckboxFilterItem
            label="Auto Approve Pendaftaran Anggota"
            description="Jika aktif, anggota baru langsung aktif tanpa persetujuan"
            checked={config.autoApproveAnggota}
            onChange={(v) => setVal("autoApproveAnggota", v)}
            variant="card"
          />

          <CheckboxFilterItem
            label="Wajib Verifikasi Identitas"
            description="Anggota harus lolos verifikasi data diri"
            checked={config.wajibVerifikasiIdentitas}
            onChange={(v) => setVal("wajibVerifikasiIdentitas", v)}
            variant="card"
          />

          <CheckboxFilterItem
            label="Wajib Upload Dokumen Pendukung"
            description="KTP / dokumen lain harus diunggah"
            checked={config.wajibUploadDokumen}
            onChange={(v) => setVal("wajibUploadDokumen", v)}
            variant="card"
          />

        </div>
      </GlassCard>

{/* PENOMORAN ANGGOTA */}
<GlassCard>
  <ActionBar title="Format Nomor Registrasi Anggota" icon={<Users size={22} />} />

  {/* AUTO */}
<div className="grid md:grid-cols-3 gap-3 mt-4">

  <CheckboxFilterItem
    label="Generate Otomatis"
    description="Nomor dibuat oleh sistem"
    checked={config.autoGenerateNomor}
    onChange={(v) => setVal("autoGenerateNomor", v)}
    variant="card"
  />

  <CheckboxFilterItem
    label="Pakai Bulan"
    description="Tambahkan bulan registrasi"
    checked={config.pakaiBulan}
    onChange={(v) => setVal("pakaiBulan", v)}
    variant="card"
  />

  <CheckboxFilterItem
    label="Pakai Tahun"
    description="Tambahkan tahun registrasi"
    checked={config.gunakanTahun}
    onChange={(v) => setVal("gunakanTahun", v)}
    variant="card"
  />
</div>

  {/* FORMAT BUILDER — 1 ROW */}
<div className="grid md:grid-cols-5 gap-3 mt-6">
<TextInput
  label="Nomor Terakhir"
  placeholder="Contoh: 0"
  inputMode="numeric"
  value={config.nomorTerakhir}
  onChange={(v) => {
    const onlyNumber = String(v).replace(/\D/g, "");
    setVal("nomorTerakhir", onlyNumber);
  }}
/>


<TextInput
  label="Jumlah Digit"
  placeholder="Contoh: 4"
  inputMode="numeric"
  value={config.panjangUrutan}
  onChange={(v) => {
    const onlyNumber = String(v).replace(/\D/g, "");
    setVal("panjangUrutan", onlyNumber);
  }}
/>


<SelectPremium
  label="Pemisah"
  placeholder="Pilih Pemisah"
  value={config.separator}
  onChange={(v) => setVal("separator", v)}
  options={[
    { label: "Tanpa", value: "" },
    { label: "/", value: "/" },
    { label: "-", value: "-" },
    { label: ".", value: "." },
  ]}
/>


<TextInput
  label="Prefix"
  placeholder="Contoh: AGT"
  value={config.prefixNomor}
  onChange={(v) => setVal("prefixNomor", String(v ?? "").toUpperCase())}
/>


<TextInput
  label="Kode"
  placeholder="Contoh: KSP01"
  value={config.kodeKoperasi}
  onChange={(v) => setVal("kodeKoperasi", String(v ?? "").toUpperCase())}
/>

</div>

  {/* PREVIEW */}
  <TotalsSection
    className="mt-6"
    items={[
      {
        label: "Preview Nomor",
        value: (() => {
          if (!config.autoGenerateNomor) return "Manual";

          const now = new Date();
          const parts = [];

          if (config.prefixNomor) parts.push(config.prefixNomor);
          if (config.kodeKoperasi) parts.push(config.kodeKoperasi);
          if (config.pakaiBulan) parts.push(String(now.getMonth() + 1).padStart(2, "0"));
          if (config.gunakanTahun) parts.push(now.getFullYear());

          const running =
            config.nomorTerakhir && config.panjangUrutan
              ? String(Number(config.nomorTerakhir) + 1).padStart(
                  Number(config.panjangUrutan),
                  "0"
                )
              : "0001";

          parts.push(running);

          return parts.join(config.separator || "");
        })(),
      },
      {
        label: "Mode Penomoran",
        value: config.autoGenerateNomor ? "Otomatis" : "Manual",
      },
    ]}
  />
</GlassCard>

{/* MASA AKTIF & REAKTIVASI */}
<GlassCard>
  <ActionBar title="Siklus Status Keanggotaan" icon={<Clock size={22} />} />

  {/* ROW 1 */}
  <div className="grid md:grid-cols-2 gap-4 mt-4">
    <CheckboxFilterItem
      label="Auto Nonaktif Jika Menunggak"
      description="Status anggota otomatis nonaktif jika melewati batas"
      checked={config.autoNonaktifJikaNunggak}
      onChange={(v) => setVal("autoNonaktifJikaNunggak", v)}
      variant="card"
    />

    <CheckboxFilterItem
      label="Izinkan Reaktivasi Anggota"
      description="Anggota nonaktif dapat diaktifkan kembali oleh pengurus"
      checked={config.izinkanReaktivasi}
      onChange={(v) => setVal("izinkanReaktivasi", v)}
      variant="card"
    />
  </div>

  {/* ROW 2 */}
  <div className="grid md:grid-cols-2 gap-4 mt-6">
<TextInput
  label="Masa Aktif Anggota (Bulan)"
  placeholder="Contoh: 12"
  inputMode="numeric"
  value={config.masaAktifBulan}
  suffix="bulan"
  onChange={(val) => {
    const onlyNumber = String(val).replace(/\D/g, "");
    setVal("masaAktifBulan", onlyNumber);
  }}
/>


<TextInput
  label="Batas Tunggakan (Bulan)"
  placeholder="Contoh: 3"
  inputMode="numeric"
  value={config.batasTunggakanBulan}
  suffix="bulan"
  onChange={(val) => {
    const onlyNumber = String(val).replace(/\D/g, "");
    setVal("batasTunggakanBulan", onlyNumber);
  }}
/>

  </div>
</GlassCard>

      {/* VALIDASI */}
      <GlassCard>
        <ActionBar title="Validasi Sistem" />
        <TotalsSection
          items={[
            { label: "Berlaku Untuk", value: "Semua Anggota" },
            { label: "Audit Trail", value: "Aktif" },
            { label: "Mode Sistem", value: "Terkontrol" },
          ]}
        />
        <div className="flex justify-end mt-4">
          <ActionButton
            icon={<Save size={16} />}
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? "Menyimpan..." : "Simpan Pengaturan Keanggotaan"}
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}