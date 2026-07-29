//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\kesehatan\karantina\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Lock,
  ShieldCheck,
  AlertTriangle,
  CalendarDays,
  ClipboardList,
  ScanSearch,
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

export default function KesehatanKarantinaPage() {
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
      kode: "KR-24001",
      batch: "BR-24008",
      lokasi: "Zona Karantina A",
      jumlah: 25,
      alasan: "Observasi Gejala",
      status: "Aktif",
    },
    {
      kode: "KR-24002",
      batch: "BR-24005",
      lokasi: "Zona Karantina B",
      jumlah: 14,
      alasan: "Pasca Datang",
      status: "Monitoring",
    },
    {
      kode: "KR-24003",
      batch: "BR-24003",
      lokasi: "Zona Karantina A",
      jumlah: 8,
      alasan: "Cedera",
      status: "Selesai",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Karantina Ternak"
        subtitle="Isolasi, observasi, dan pengendalian risiko penyebaran penyakit"
        icon={<Lock size={24} />}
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
        <SummaryCard icon={Lock} label="Dalam Karantina" value="39" />
        <SummaryCard icon={ShieldCheck} label="Selesai Bulan Ini" value="18" />
        <SummaryCard icon={CalendarDays} label="Rata-rata Hari" value="7 Hari" />
        <SummaryCard icon={AlertTriangle} label="Kasus Prioritas" value="2" />
      </div>

      {/* Form + Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form */}
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Input Karantina Baru</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Kode Karantina" placeholder="KR-24004" />
            <DatePicker label="Tanggal Masuk" />

            <TextInput label="Batch / Tag" placeholder="BR-24010" />

            <SelectInput
              label="Lokasi Karantina"
              options={[
                { label: "Zona Karantina A", value: "A" },
                { label: "Zona Karantina B", value: "B" },
              ]}
            />

            <TextInput label="Jumlah Ekor" placeholder="12" />

            <SelectInput
              label="Alasan"
              options={[
                { label: "Observasi Gejala", value: "gejala" },
                { label: "Pasca Datang", value: "datang" },
                { label: "Cedera", value: "cedera" },
                { label: "Kontak Risiko", value: "kontak" },
              ]}
            />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Perlu observasi nafsu makan dan suhu tubuh..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Karantina"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        {/* Insight */}
        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Risiko</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Zona Terpadat</div>
            <div className="text-xl font-bold mt-1">Zona A</div>
          </div>

          <div className="rounded-2xl border p-4 flex gap-3">
            <ScanSearch size={18} />
            <p className="text-sm">
              Batch baru wajib observasi minimal 5 hari.
            </p>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 flex gap-3">
            <AlertTriangle size={18} className="text-yellow-600" />
            <p className="text-sm text-yellow-700">
              Jangan campur batch berbeda dalam satu zona.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Daftar Karantina</h3>
          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kode</th>
                <th className="text-left py-3">Batch</th>
                <th className="text-left py-3">Lokasi</th>
                <th className="text-left py-3">Jumlah</th>
                <th className="text-left py-3">Alasan</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kode}</td>
                  <td className="py-3">{row.batch}</td>
                  <td className="py-3">{row.lokasi}</td>
                  <td className="py-3">{row.jumlah}</td>
                  <td className="py-3">{row.alasan}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Selesai"
                          ? "green"
                          : row.status === "Monitoring"
                          ? "yellow"
                          : "red"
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