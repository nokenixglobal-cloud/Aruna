//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\produksi\bobot\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Scale,
  TrendingUp,
  Gauge,
  ClipboardCheck,
  Activity,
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

export default function ProduksiBobotPage() {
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
      umur: "28 Hari",
      bobot: "1.42 Kg",
      adg: "58 gr",
      status: "Baik",
    },
    {
      kandang: "Kandang B",
      umur: "28 Hari",
      bobot: "1.31 Kg",
      adg: "51 gr",
      status: "Perlu Boost",
    },
    {
      kandang: "Kandang C",
      umur: "28 Hari",
      bobot: "1.47 Kg",
      adg: "60 gr",
      status: "Optimal",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Monitoring Bobot"
        subtitle="Pantau pertumbuhan ternak, ADG, dan pencapaian target bobot"
        icon={<Scale size={24} />}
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
        <SummaryCard icon={Scale} label="Bobot Rata-rata" value="1.40 Kg" />
        <SummaryCard icon={TrendingUp} label="ADG" value="56 gr" />
        <SummaryCard icon={Gauge} label="Target Tercapai" value="84%" />
        <SummaryCard icon={ClipboardCheck} label="Sampling Hari Ini" value="96" />
      </div>

      {/* Form + Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form */}
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Input Sampling Bobot</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DatePicker label="Tanggal Sampling" />

            <SelectInput
              label="Kandang"
              options={[
                { label: "Kandang A", value: "A" },
                { label: "Kandang B", value: "B" },
                { label: "Kandang C", value: "C" },
                { label: "Kandang D", value: "D" },
              ]}
            />

            <TextInput label="Jumlah Sampel" placeholder="30" />
            <TextInput label="Bobot Rata-rata" placeholder="1.42 Kg" />

            <TextInput label="Umur Ternak" placeholder="28 Hari" />
            <TextInput label="ADG" placeholder="58 gr" />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Pertumbuhan baik, konsumsi normal..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Data"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        {/* Insight */}
        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Growth</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Terbaik</div>
            <div className="text-xl font-bold mt-1">Kandang C</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Terendah</div>
            <div className="text-xl font-bold mt-1">Kandang B</div>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 flex gap-3">
            <AlertTriangle size={18} className="text-yellow-600" />
            <p className="text-sm text-yellow-700">
              Bobot di bawah target perlu evaluasi pakan & kesehatan.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Performa Per Kandang</h3>
          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kandang</th>
                <th className="text-left py-3">Umur</th>
                <th className="text-left py-3">Bobot</th>
                <th className="text-left py-3">ADG</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kandang}</td>
                  <td className="py-3">{row.umur}</td>
                  <td className="py-3">{row.bobot}</td>
                  <td className="py-3">{row.adg}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Optimal"
                          ? "green"
                          : row.status === "Perlu Boost"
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