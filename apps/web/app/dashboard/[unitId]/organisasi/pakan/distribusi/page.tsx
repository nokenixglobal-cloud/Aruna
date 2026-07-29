//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\pakan\distribusi\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Truck,
  PackageCheck,
  Warehouse,
  Route,
  Scale,
  TimerReset,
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

export default function PakanDistribusiPage() {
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
      kode: "DS-24001",
      tujuan: "Kandang A",
      item: "Jagung",
      qty: "850 Kg",
      waktu: "Pagi",
      status: "Terkirim",
    },
    {
      kode: "DS-24002",
      tujuan: "Kandang B",
      item: "Konsentrat",
      qty: "420 Kg",
      waktu: "Siang",
      status: "Proses",
    },
    {
      kode: "DS-24003",
      tujuan: "Kandang C",
      item: "Dedak",
      qty: "600 Kg",
      waktu: "Sore",
      status: "Draft",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Distribusi Pakan"
        subtitle="Atur penyaluran pakan dari gudang ke kandang secara terukur"
        icon={<Truck size={24} />}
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
        <SummaryCard icon={PackageCheck} label="Distribusi Hari Ini" value="3.2 Ton" />
        <SummaryCard icon={Warehouse} label="Gudang Asal" value="3 Unit" />
        <SummaryCard icon={Route} label="Trip Hari Ini" value="8" />
        <SummaryCard icon={TimerReset} label="Ketepatan Jadwal" value="97%" />
      </div>

      {/* Form + Side */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form */}
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Input Distribusi Baru</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Kode Distribusi" placeholder="DS-24004" />
            <DatePicker label="Tanggal Distribusi" />

            <SelectInput
              label="Gudang Asal"
              options={[
                { label: "Gudang A", value: "A" },
                { label: "Gudang B", value: "B" },
                { label: "Gudang C", value: "C" },
              ]}
            />

            <SelectInput
              label="Kandang Tujuan"
              options={[
                { label: "Kandang A", value: "KA" },
                { label: "Kandang B", value: "KB" },
                { label: "Kandang C", value: "KC" },
                { label: "Kandang D", value: "KD" },
              ]}
            />

            <SelectInput
              label="Jenis Pakan"
              options={[
                { label: "Jagung", value: "jagung" },
                { label: "Konsentrat", value: "konsentrat" },
                { label: "Dedak", value: "dedak" },
                { label: "Premix", value: "premix" },
              ]}
            />

            <TextInput label="Jumlah" placeholder="750 Kg" />

            <SelectInput
              label="Shift"
              options={[
                { label: "Pagi", value: "pagi" },
                { label: "Siang", value: "siang" },
                { label: "Sore", value: "sore" },
                { label: "Malam", value: "malam" },
              ]}
            />

            <TextInput label="Petugas" placeholder="Budi Santoso" />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Distribusi rutin sesuai jadwal feeding..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Distribusi"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        {/* Insight */}
        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Analisa Distribusi</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Rata-rata / Trip</div>
            <div className="text-xl font-bold mt-1">410 Kg</div>
          </div>

          <div className="rounded-2xl border p-4 flex gap-3">
            <Scale size={18} />
            <p className="text-sm">
              Kandang B konsumsi tertinggi hari ini.
            </p>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Efisiensi Rute</div>
            <div className="text-xl font-bold mt-1">Optimal</div>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Riwayat Distribusi</h3>
          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kode</th>
                <th className="text-left py-3">Tujuan</th>
                <th className="text-left py-3">Item</th>
                <th className="text-left py-3">Qty</th>
                <th className="text-left py-3">Waktu</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kode}</td>
                  <td className="py-3">{row.tujuan}</td>
                  <td className="py-3">{row.item}</td>
                  <td className="py-3">{row.qty}</td>
                  <td className="py-3">{row.waktu}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Terkirim"
                          ? "green"
                          : row.status === "Proses"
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