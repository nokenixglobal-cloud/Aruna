//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\kesehatan\pemeriksaan\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Stethoscope,
  ClipboardCheck,
  HeartPulse,
  Thermometer,
  SearchCheck,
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

export default function KesehatanPemeriksaanPage() {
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
      kode: "PM-24001",
      kandang: "Kandang A",
      jumlah: 120,
      hasil: "Sehat",
      petugas: "drh. Andi",
      status: "Selesai",
    },
    {
      kode: "PM-24002",
      kandang: "Kandang B",
      jumlah: 85,
      hasil: "Perlu Observasi",
      petugas: "Rina",
      status: "Tindak Lanjut",
    },
    {
      kode: "PM-24003",
      kandang: "Kandang D",
      jumlah: 60,
      hasil: "Sehat",
      petugas: "drh. Andi",
      status: "Selesai",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Pemeriksaan Kesehatan"
        subtitle="Pemeriksaan rutin, screening gejala, dan evaluasi kondisi ternak"
        icon={<Stethoscope size={24} />}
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
        <SummaryCard icon={ClipboardCheck} label="Diperiksa Hari Ini" value="265" />
        <SummaryCard icon={HeartPulse} label="Tingkat Sehat" value="94%" />
        <SummaryCard icon={Thermometer} label="Suhu Normal" value="91%" />
        <SummaryCard icon={SearchCheck} label="Kasus Temuan" value="7" />
      </div>

      {/* Form + Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form */}
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Input Pemeriksaan</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Kode Pemeriksaan" placeholder="PM-24004" />
            <DatePicker label="Tanggal Pemeriksaan" />

            <SelectInput
              label="Kandang"
              options={[
                { label: "Kandang A", value: "A" },
                { label: "Kandang B", value: "B" },
                { label: "Kandang C", value: "C" },
                { label: "Kandang D", value: "D" },
              ]}
            />

            <TextInput label="Jumlah Dicek" placeholder="120" />

            <TextInput label="Petugas" placeholder="drh. Andi" />

            <SelectInput
              label="Hasil Umum"
              options={[
                { label: "Sehat", value: "sehat" },
                { label: "Perlu Observasi", value: "obs" },
                { label: "Sakit", value: "sakit" },
              ]}
            />
          </div>

          <TextAreaInput
            label="Catatan Klinis"
            placeholder="Nafsu makan baik, pernafasan normal..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Pemeriksaan"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        {/* Insight */}
        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Medis</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Kandang Terbaik</div>
            <div className="text-xl font-bold mt-1">Kandang A</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Perlu Monitoring</div>
            <div className="text-xl font-bold mt-1">Kandang B</div>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 flex gap-3">
            <AlertTriangle size={18} className="text-yellow-600" />
            <p className="text-sm text-yellow-700">
              Jika gejala meningkat, pindahkan ke karantina segera.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Riwayat Pemeriksaan</h3>
          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kode</th>
                <th className="text-left py-3">Kandang</th>
                <th className="text-left py-3">Jumlah</th>
                <th className="text-left py-3">Hasil</th>
                <th className="text-left py-3">Petugas</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kode}</td>
                  <td className="py-3">{row.kandang}</td>
                  <td className="py-3">{row.jumlah}</td>
                  <td className="py-3">{row.hasil}</td>
                  <td className="py-3">{row.petugas}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Selesai"
                          ? "green"
                          : row.status === "Tindak Lanjut"
                          ? "yellow"
                          : "gray"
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