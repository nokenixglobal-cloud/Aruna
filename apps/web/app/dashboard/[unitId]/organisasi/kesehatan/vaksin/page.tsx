//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\kesehatan\vaksin\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Syringe,
  ShieldCheck,
  CalendarDays,
  ClipboardList,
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

export default function KesehatanVaksinPage() {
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
      kode: "VK-24001",
      batch: "BR-24008",
      vaksin: "ND Clone",
      jumlah: 420,
      jadwal: "20 Apr 2026",
      status: "Selesai",
    },
    {
      kode: "VK-24002",
      batch: "BR-24010",
      vaksin: "Gumboro",
      jumlah: 380,
      jadwal: "22 Apr 2026",
      status: "Terjadwal",
    },
    {
      kode: "VK-24003",
      batch: "BR-24005",
      vaksin: "AI",
      jumlah: 250,
      jadwal: "18 Apr 2026",
      status: "Monitoring",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Vaksinasi Ternak"
        subtitle="Kelola jadwal vaksin, pelaksanaan, dan perlindungan populasi"
        icon={<Syringe size={24} />}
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
        <SummaryCard icon={ShieldCheck} label="Coverage Vaksin" value="88%" />
        <SummaryCard icon={ClipboardList} label="Vaksin Bulan Ini" value="1.240" />
        <SummaryCard icon={CalendarDays} label="Jadwal Pending" value="3" />
        <SummaryCard icon={BadgeCheck} label="Batch Lengkap" value="12" />
      </div>

      {/* Form + Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form */}
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Input Jadwal Vaksin</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Kode Vaksinasi" placeholder="VK-24004" />
            <DatePicker label="Tanggal Pelaksanaan" />

            <TextInput label="Batch / Tag" placeholder="BR-24012" />

            <SelectInput
              label="Jenis Vaksin"
              options={[
                { label: "ND Clone", value: "nd" },
                { label: "Gumboro", value: "gumboro" },
                { label: "AI", value: "ai" },
                { label: "IB", value: "ib" },
              ]}
            />

            <TextInput label="Jumlah Ekor" placeholder="500" />

            <SelectInput
              label="Metode"
              options={[
                { label: "Tetes Mata", value: "mata" },
                { label: "Air Minum", value: "air" },
                { label: "Suntik", value: "inject" },
                { label: "Spray", value: "spray" },
              ]}
            />

            <TextInput label="Petugas" placeholder="Tim Medis A" />
            <TextInput label="No Batch Vaksin" placeholder="LOT-77812" />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Pastikan cold chain terjaga sebelum aplikasi..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Jadwal"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        {/* Insight */}
        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Biosecurity</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Batch Terdekat</div>
            <div className="text-xl font-bold mt-1">BR-24010</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Coverage Target</div>
            <div className="text-xl font-bold mt-1">95%</div>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 flex gap-3">
            <AlertTriangle size={18} className="text-yellow-600" />
            <p className="text-sm text-yellow-700">
              Vaksin terlambat dapat meningkatkan risiko wabah.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Riwayat Vaksinasi</h3>
          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kode</th>
                <th className="text-left py-3">Batch</th>
                <th className="text-left py-3">Vaksin</th>
                <th className="text-left py-3">Jumlah</th>
                <th className="text-left py-3">Jadwal</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kode}</td>
                  <td className="py-3">{row.batch}</td>
                  <td className="py-3">{row.vaksin}</td>
                  <td className="py-3">{row.jumlah}</td>
                  <td className="py-3">{row.jadwal}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Selesai"
                          ? "green"
                          : row.status === "Terjadwal"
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