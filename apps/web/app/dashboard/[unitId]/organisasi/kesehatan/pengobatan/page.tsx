//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\kesehatan\pengobatan\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams,useRouter } from "next/navigation";
import {
  Pill,
  Syringe,
  ClipboardPlus,
  HeartPulse,
  BadgeCheck,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SelectInput from "@/components/ui/forms/SelectInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import StatusPill from "@/components/ui/common/StatusPill";

export default function KesehatanPengobatanPage() {
  const router = useRouter();     
  const params = useParams();
  const unitId = params?.unitId as string;

  const [saving, setSaving] = useState(false);

  if (!unitId) return null;

  async function handleSave() {
    setSaving(true);
    setTimeout(() => setSaving(false), 1000);
  }

  const rows = [
    {
      kode: "OB-24001",
      kandang: "Kandang B",
      kasus: "Flu Ringan",
      obat: "Antibiotik A",
      jumlah: 18,
      status: "Proses",
    },
    {
      kode: "OB-24002",
      kandang: "Kandang D",
      kasus: "Cedera",
      obat: "Vitamin + Salep",
      jumlah: 6,
      status: "Selesai",
    },
    {
      kode: "OB-24003",
      kandang: "Kandang A",
      kasus: "Stress",
      obat: "Elektrolit",
      jumlah: 12,
      status: "Monitoring",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Pengobatan Ternak"
        subtitle="Kelola tindakan medis, pemberian obat, dan monitoring kesembuhan"
        icon={<Pill size={24} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard icon={ClipboardPlus} label="Kasus Aktif" value="7" />
        <SummaryCard icon={Pill} label="Terapi Hari Ini" value="36" />
        <SummaryCard icon={HeartPulse} label="Recovery Rate" value="91%" />
        <SummaryCard icon={BadgeCheck} label="Selesai Bulan Ini" value="48" />
      </div>

      {/* Form + Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form */}
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Input Pengobatan</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Kode Pengobatan" placeholder="OB-24004" />
            <DatePicker label="Tanggal Tindakan" />

            <SelectInput
              label="Kandang"
              options={[
                { label: "Kandang A", value: "A" },
                { label: "Kandang B", value: "B" },
                { label: "Kandang C", value: "C" },
                { label: "Kandang D", value: "D" },
              ]}
            />

            <TextInput label="Jumlah Ditangani" placeholder="10" />

            <TextInput label="Diagnosa" placeholder="Flu Ringan" />

            <TextInput label="Obat / Vitamin" placeholder="Antibiotik A" />

            <SelectInput
              label="Metode"
              options={[
                { label: "Oral", value: "oral" },
                { label: "Suntik", value: "inject" },
                { label: "Topikal", value: "topikal" },
                { label: "Campur Air", value: "air" },
              ]}
            />

            <TextInput label="Petugas" placeholder="Rina" />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Dosis sesuai SOP, evaluasi ulang 3 hari..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Pengobatan"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        {/* Insight */}
        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Terapi</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Kasus Terbanyak</div>
            <div className="text-xl font-bold mt-1">Flu Ringan</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Obat Paling Dipakai</div>
            <div className="text-xl font-bold mt-1">Elektrolit</div>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 flex gap-3">
            <AlertTriangle size={18} className="text-yellow-600" />
            <p className="text-sm text-yellow-700">
              Hindari penggunaan antibiotik tanpa diagnosa jelas.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Riwayat Pengobatan</h3>
          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kode</th>
                <th className="text-left py-3">Kandang</th>
                <th className="text-left py-3">Kasus</th>
                <th className="text-left py-3">Obat</th>
                <th className="text-left py-3">Jumlah</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kode}</td>
                  <td className="py-3">{row.kandang}</td>
                  <td className="py-3">{row.kasus}</td>
                  <td className="py-3">{row.obat}</td>
                  <td className="py-3">{row.jumlah}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Selesai"
                          ? "green"
                          : row.status === "Proses"
                          ? "yellow"
                          : "blue"
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}