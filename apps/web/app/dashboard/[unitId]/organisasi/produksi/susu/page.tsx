//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\produksi\susu\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Milk,
  Droplets,
  Clock3,
  Wallet,
  ClipboardCheck,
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

export default function ProduksiSusuPage() {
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
      kode: "SS-24001",
      shift: "Pagi",
      jumlah: "420 L",
      sapi: 28,
      kualitas: "A",
      status: "Selesai",
    },
    {
      kode: "SS-24002",
      shift: "Siang",
      jumlah: "305 L",
      sapi: 26,
      kualitas: "A",
      status: "Selesai",
    },
    {
      kode: "SS-24003",
      shift: "Sore",
      jumlah: "278 L",
      sapi: 24,
      kualitas: "B",
      status: "Verifikasi",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Produksi Susu"
        subtitle="Catat hasil perah, kualitas susu, dan performa ternak perah"
        icon={<Milk size={24} />}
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
        <SummaryCard icon={Droplets} label="Total Hari Ini" value="1.003 L" />
        <SummaryCard icon={Clock3} label="Shift Aktif" value="3 Shift" />
        <SummaryCard icon={ClipboardCheck} label="Grade A" value="82%" />
        <SummaryCard icon={Wallet} label="Estimasi Nilai" value="Rp 7.8 Jt" />
      </div>

      {/* Form + Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form */}
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Input Produksi Susu</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Kode Produksi" placeholder="SS-24004" />
            <DatePicker label="Tanggal Produksi" />

            <SelectInput
              label="Shift"
              options={[
                { label: "Pagi", value: "pagi" },
                { label: "Siang", value: "siang" },
                { label: "Sore", value: "sore" },
              ]}
            />

            <TextInput label="Jumlah Ternak Perah" placeholder="28" />

            <TextInput label="Volume Susu" placeholder="410 L" />

            <SelectInput
              label="Kualitas"
              options={[
                { label: "Grade A", value: "A" },
                { label: "Grade B", value: "B" },
                { label: "Grade C", value: "C" },
              ]}
            />

            <TextInput label="Petugas" placeholder="Tim Perah 1" />
            <TextInput label="Suhu Penyimpanan" placeholder="4°C" />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Produksi stabil, kualitas baik..."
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
          <h3 className="font-semibold text-sm">Insight Susu</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Produktivitas / Ekor</div>
            <div className="text-xl font-bold mt-1">35.8 L</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Shift Terbaik</div>
            <div className="text-xl font-bold mt-1">Pagi</div>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 flex gap-3">
            <AlertTriangle size={18} className="text-yellow-600" />
            <p className="text-sm text-yellow-700">
              Pendinginan lambat dapat menurunkan kualitas susu.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Riwayat Produksi Susu</h3>
          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kode</th>
                <th className="text-left py-3">Shift</th>
                <th className="text-left py-3">Jumlah</th>
                <th className="text-left py-3">Ternak</th>
                <th className="text-left py-3">Kualitas</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kode}</td>
                  <td className="py-3">{row.shift}</td>
                  <td className="py-3">{row.jumlah}</td>
                  <td className="py-3">{row.sapi}</td>
                  <td className="py-3">{row.kualitas}</td>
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