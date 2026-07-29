//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\pakan\konsumsi\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  BarChart3,
  Wheat,
  Gauge,
  Scale,
  TrendingUp,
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

export default function PakanKonsumsiPage() {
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
      kandang: "Kandang A",
      populasi: 1080,
      pakan: "920 Kg",
      ratio: "0.85",
      status: "Normal",
    },
    {
      kandang: "Kandang B",
      populasi: 1490,
      pakan: "1.420 Kg",
      ratio: "0.95",
      status: "Tinggi",
    },
    {
      kandang: "Kandang C",
      populasi: 1320,
      pakan: "1.030 Kg",
      ratio: "0.78",
      status: "Efisien",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Konsumsi Pakan"
        subtitle="Monitoring pemakaian pakan per kandang dan efisiensi feeding"
        icon={<BarChart3 size={24} />}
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
        <SummaryCard icon={Wheat} label="Konsumsi Hari Ini" value="3.37 Ton" />
        <SummaryCard icon={Gauge} label="Rata-rata / Ekor" value="0.86 Kg" />
        <SummaryCard icon={TrendingUp} label="FCR Sementara" value="1.61" />
        <SummaryCard icon={Scale} label="Efisiensi" value="Baik" />
      </div>

      {/* Form + Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form */}
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Input Konsumsi Harian</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DatePicker label="Tanggal" />

            <SelectInput
              label="Kandang"
              options={[
                { label: "Kandang A", value: "A" },
                { label: "Kandang B", value: "B" },
                { label: "Kandang C", value: "C" },
                { label: "Kandang D", value: "D" },
              ]}
            />

            <TextInput label="Populasi Saat Ini" placeholder="1080" />

            <SelectInput
              label="Jenis Pakan"
              options={[
                { label: "Jagung", value: "jagung" },
                { label: "Konsentrat", value: "konsentrat" },
                { label: "Mix Formula", value: "mix" },
              ]}
            />

            <TextInput label="Total Konsumsi" placeholder="920 Kg" />

            <TextInput label="Sisa Pakan" placeholder="15 Kg" />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Nafsu makan baik, kondisi kandang stabil..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Konsumsi"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        {/* Insight */}
        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Feeding</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Kandang Terboros</div>
            <div className="text-xl font-bold mt-1">Kandang B</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Kandang Paling Efisien</div>
            <div className="text-xl font-bold mt-1">Kandang C</div>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 flex gap-3">
            <AlertTriangle size={18} className="text-yellow-600" />
            <p className="text-sm text-yellow-700">
              Konsumsi terlalu tinggi dapat menurunkan margin profit.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Monitoring Per Kandang</h3>
          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kandang</th>
                <th className="text-left py-3">Populasi</th>
                <th className="text-left py-3">Pakan</th>
                <th className="text-left py-3">Kg / Ekor</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kandang}</td>
                  <td className="py-3">{row.populasi}</td>
                  <td className="py-3">{row.pakan}</td>
                  <td className="py-3">{row.ratio}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Efisien"
                          ? "green"
                          : row.status === "Tinggi"
                          ? "red"
                          : "yellow"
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