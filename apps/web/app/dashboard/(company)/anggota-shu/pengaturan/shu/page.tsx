//===========================================================
// apps\web\app\dashboard\anggota-shu\pengaturan\shu\page.tsx
//===========================================================

"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import {
  Calculator,
  ArrowLeft,
  Save,
  ShieldCheck,
  Calendar,
  Percent,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import TotalsSection from "@/components/company/units/pos-penjualan/TotalsSection";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

export default function PengaturanSHUPage() {
  const router = useRouter();

  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [config, setConfig] = useState({
    tahunBuku: "",
    statusPeriode: "AKTIF",

    cadangan: "",
    jasaAnggota: "",
    pengurus: "",
    danaSosial: "",

    bobotSimpanan: "",
    bobotPartisipasi: "",

    statusAnggota: "AKTIF",
    minimalBulan: "",
  });

  const setVal = (key: string, val: any) =>
    setConfig((prev) => ({ ...prev, [key]: val }));

  /* ================= VALIDASI ================= */

  const totalAlokasi =
    Number(config.cadangan) +
    Number(config.jasaAnggota) +
    Number(config.pengurus) +
    Number(config.danaSosial);

  const totalBobot =
    Number(config.bobotSimpanan) +
    Number(config.bobotPartisipasi);

  const alokasiValid = totalAlokasi === 100;
  const bobotValid = totalBobot === 100;

  const periodeDitutup = config.statusPeriode === "DITUTUP";

  const handleSave = async () => {
    if (!alokasiValid || !bobotValid) return;

    try {
      const payload = {
        tahun_buku: Number(config.tahunBuku),

        persen_cadangan: Number(config.cadangan),
        persen_jasa_anggota: Number(config.jasaAnggota),
        persen_pengurus: Number(config.pengurus),
        persen_dana_sosial: Number(config.danaSosial),

        bobot_simpanan: Number(config.bobotSimpanan),
        bobot_partisipasi: Number(config.bobotPartisipasi),

        status:
          config.statusPeriode === "DITUTUP"
            ? "ditutup"
            : "aktif",

        status_anggota: config.statusAnggota,
        minimal_bulan_keanggotaan:
          Number(config.minimalBulan),
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/pengaturan-shu`,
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
        const text = await res.text();
        throw new Error(text);
      }

      alert("Kebijakan SHU berhasil disimpan ✅");

      router.replace("/dashboard/anggota-shu/pengaturan");
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan kebijakan SHU ❌");
    }
  };

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/koperasi/pengaturan-shu`,
          { credentials: "include" }
        );

        if (!res.ok) return;

        const data = await res.json();
        if (!data) return;

        setConfig({
          tahunBuku: data.tahun_buku?.toString() || "",
          statusPeriode:
            data.status === "ditutup" ? "DITUTUP" : "AKTIF",

          cadangan: data.persen_cadangan?.toString() || "",
          jasaAnggota: data.persen_jasa_anggota?.toString() || "",
          pengurus: data.persen_pengurus?.toString() || "",
          danaSosial: data.persen_dana_sosial?.toString() || "",

          bobotSimpanan: data.bobot_simpanan?.toString() || "",
          bobotPartisipasi: data.bobot_partisipasi?.toString() || "",

          statusAnggota: data.status_anggota || "AKTIF",
          minimalBulan:
            data.minimal_bulan_keanggotaan?.toString() || "0",
        });

    setUpdatedAt(data.updated_at ?? data.created_at);        
      } catch (err) {
        console.error("Gagal load SHU:", err);
      }
    }

    loadData();
  }, []);

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* HEADER */}
      <PageHeader
        title="SHU Policy Engine"
        subtitle="Aturan resmi & kontrol distribusi SHU koperasi"
        icon={<Calculator size={24} />}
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

      {/* ================= RINGKASAN SHU ================= */}
      <GlassCard className="p-8">
 <div className="flex items-center justify-between mb-8">
  {/* Left: Icon + Title */}
  <div className="flex items-center gap-4">
    <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
      <ShieldCheck size={22} />
    </div>
    <div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-white">
        Ringkasan Kebijakan SHU
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Monitoring formula distribusi & periode SHU koperasi
      </p>
    </div>
  </div>

  {/* Right: Timestamp */}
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

<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

          <TotalsSection
            items={[
              { label: "Tahun Buku", value: config.tahunBuku },
              { label: "Status Periode", value: config.statusPeriode },
            ]}
          />

          <TotalsSection
            items={[
              { label: "Cadangan", value: `${config.cadangan}%` },
              { label: "Jasa Anggota", value: `${config.jasaAnggota}%` },
              { label: "Pengurus", value: `${config.pengurus}%` },
              { label: "Dana Sosial", value: `${config.danaSosial}%` },
            ]}
          />

          <TotalsSection
            items={[
              { label: "Bobot Simpanan", value: `${config.bobotSimpanan}%` },
              { label: "Bobot Partisipasi", value: `${config.bobotPartisipasi}%` },
              {
                label: "Minimal Keanggotaan",
                value: `${config.minimalBulan} Bulan`,
              },
            ]}
          />

        </div>
      </GlassCard>

      {/* PERIODE */}
      <GlassCard>
        <ActionBar
          title="Periode SHU"
          icon={<Calendar size={18} />}
          status={{
            label: periodeDitutup ? "Periode Ditutup" : "Periode Aktif",
            tone: periodeDitutup ? "danger" : "success",
          }}
        />

        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <TextInput
            label="Tahun Buku"
            value={config.tahunBuku}
            onChange={(v) => setVal("tahunBuku", v)}
            disabled={periodeDitutup}
            placeholder="2026"
            className="placeholder:text-gray-400"               
          />

          <SearchableSelect
            label="Status Periode"
            value={config.statusPeriode}
            onChange={(v) => setVal("statusPeriode", v)}
            options={[
              { label: "Aktif", value: "AKTIF" },
              { label: "Ditutup", value: "DITUTUP" },
            ]}
          />
        </div>
      </GlassCard>

      {/* ================= ALOKASI ================= */}
      <GlassCard>
        <ActionBar
          title="Alokasi SHU"
          icon={<Percent size={18} />}
          status={{
            label: alokasiValid ? "Valid" : "Total Harus 100%",
            tone: alokasiValid ? "success" : "danger",
          }}
        />

        <div className="grid md:grid-cols-4 gap-4 mt-4">
          <TextInput
            label="Cadangan"
            suffix="%"
            value={config.cadangan}
            onChange={(v) => setVal("cadangan", v)}
            disabled={periodeDitutup}
            placeholder="40"
            className="placeholder:text-gray-400"         
          />

          <TextInput
            label="Jasa Anggota"
            suffix="%"
            value={config.jasaAnggota}
            onChange={(v) => setVal("jasaAnggota", v)}
            disabled={periodeDitutup}
            placeholder="40"
            className="placeholder:text-gray-400"        
          />

          <TextInput
            label="Pengurus & Pengawas"
            suffix="%"
            value={config.pengurus}
            onChange={(v) => setVal("pengurus", v)}
            disabled={periodeDitutup}
            placeholder="10"
            className="placeholder:text-gray-400"        
          />

          <TextInput
            label="Dana Sosial"
            suffix="%"
            value={config.danaSosial}
            onChange={(v) => setVal("danaSosial", v)}
            disabled={periodeDitutup}
            placeholder="10"
            className="placeholder:text-gray-400"        
          />
        </div>

        <TotalsSection
          className="mt-4"
          items={[
            { label: "Total Alokasi", value: `${totalAlokasi}%` },
            { label: "Status", value: alokasiValid ? "OK" : "Tidak Valid" },
          ]}
        />
      </GlassCard>

      {/* BOBOT */}
      <GlassCard>
        <ActionBar
          title="Bobot Jasa Anggota"
          status={{
            label: bobotValid ? "Valid" : "Total Harus 100%",
            tone: bobotValid ? "success" : "danger",
          }}
        />

        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <TextInput
            label="Bobot Simpanan"
            suffix="%"
            value={config.bobotSimpanan}
            onChange={(v) => setVal("bobotSimpanan", v)}
            disabled={periodeDitutup}
            placeholder="60"
            className="placeholder:text-gray-400"              
          />
          <TextInput
            label="Bobot Partisipasi"
            suffix="%"
            value={config.bobotPartisipasi}
            onChange={(v) => setVal("bobotPartisipasi", v)}
            disabled={periodeDitutup}
            placeholder="40"
            className="placeholder:text-gray-400"              
          />
        </div>

        <TotalsSection
          className="mt-4"
          items={[
            { label: "Total Bobot", value: `${totalBobot}%` },
            { label: "Status", value: bobotValid ? "Valid" : "Tidak Valid" },
          ]}
        />
      </GlassCard>

      {/* KRITERIA */}
      <GlassCard>
        <ActionBar title="Kriteria Anggota Berhak SHU" />

        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <SearchableSelect
            label="Status Anggota"
            value={config.statusAnggota}
            onChange={(v) => setVal("statusAnggota", v)}
            options={[
              { label: "Aktif", value: "AKTIF" },
              { label: "Semua", value: "SEMUA" },
            ]}
          />

          <SearchableSelect
            label="Minimal Lama Keanggotaan"
            value={config.minimalBulan}
            onChange={(v) => setVal("minimalBulan", v)}
            options={[
              { label: "Tanpa Syarat", value: "0" },
              { label: "≥ 3 Bulan", value: "3" },
              { label: "≥ 6 Bulan", value: "6" },
              { label: "≥ 12 Bulan", value: "12" },
            ]}
          />
        </div>
      </GlassCard>

      {/* VALIDASI */}
      <GlassCard>
        <ActionBar
          title="Validasi Sistem"
          icon={<ShieldCheck size={20} />}
        />

        <TotalsSection
          items={[
            { label: "Dipakai Oleh", value: "Mesin Perhitungan SHU" },
            { label: "Edit Setelah Dikunci", value: "Tidak Diizinkan" },
            { label: "Audit Trail", value: "Aktif" },
          ]}
        />

        <div className="flex justify-end mt-4">
          <ActionButton
            icon={<Save size={16} />}
            disabled={!alokasiValid || !bobotValid}
            onClick={handleSave}
          >
            Simpan Kebijakan SHU
          </ActionButton>
        </div>
      </GlassCard>

    </div>
  );
}