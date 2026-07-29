//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\produksi\telur\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Egg,
  PackageCheck,
  ClipboardCheck,
  Wallet,
  BarChart3,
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

export default function ProduksiTelurPage() {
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
      kode: "TL-24001",
      kandang: "Layer A",
      jumlah: 1240,
      grade: "A",
      retak: 18,
      status: "Selesai",
    },
    {
      kode: "TL-24002",
      kandang: "Layer B",
      jumlah: 980,
      grade: "B",
      retak: 24,
      status: "Selesai",
    },
    {
      kode: "TL-24003",
      kandang: "Layer C",
      jumlah: 1115,
      grade: "A",
      retak: 12,
      status: "Verifikasi",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Produksi Telur"
        subtitle="Catat hasil telur harian, grading kualitas, dan performa layer"
        icon={<Egg size={24} />}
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
        <SummaryCard icon={Egg} label="Total Hari Ini" value="3.335 Butir" />
        <SummaryCard icon={PackageCheck} label="Grade A" value="72%" />
        <SummaryCard icon={BarChart3} label="Hen Day Rate" value="89%" />
        <SummaryCard icon={Wallet} label="Estimasi Nilai" value="Rp 6.1 Jt" />
      </div>

      {/* Form + Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form */}
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Input Produksi Telur</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Kode Produksi" placeholder="TL-24004" />
            <DatePicker label="Tanggal Produksi" />

            <SelectInput
              label="Kandang Layer"
              options={[
                { label: "Layer A", value: "A" },
                { label: "Layer B", value: "B" },
                { label: "Layer C", value: "C" },
                { label: "Layer D", value: "D" },
              ]}
            />

            <TextInput label="Jumlah Telur" placeholder="1180" />

            <SelectInput
              label="Grade Dominan"
              options={[
                { label: "Grade A", value: "A" },
                { label: "Grade B", value: "B" },
                { label: "Grade C", value: "C" },
              ]}
            />

            <TextInput label="Telur Retak" placeholder="16" />

            <TextInput label="Populasi Layer" placeholder="1350" />
            <TextInput label="Petugas" placeholder="Tim Layer 1" />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Produksi stabil, cangkang kuat..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Produksi"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        {/* Insight */}
        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Layer</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Kandang Terbaik</div>
            <div className="text-xl font-bold mt-1">Layer A</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Retak Terendah</div>
            <div className="text-xl font-bold mt-1">Layer C</div>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 flex gap-3">
            <AlertTriangle size={18} className="text-yellow-600" />
            <p className="text-sm text-yellow-700">
              Retak tinggi biasanya terkait mineral atau handling.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Riwayat Produksi Telur</h3>
          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kode</th>
                <th className="text-left py-3">Kandang</th>
                <th className="text-left py-3">Jumlah</th>
                <th className="text-left py-3">Grade</th>
                <th className="text-left py-3">Retak</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kode}</td>
                  <td className="py-3">{row.kandang}</td>
                  <td className="py-3">{row.jumlah}</td>
                  <td className="py-3">{row.grade}</td>
                  <td className="py-3">{row.retak}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Selesai"
                          ? "green"
                          : row.status === "Verifikasi"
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