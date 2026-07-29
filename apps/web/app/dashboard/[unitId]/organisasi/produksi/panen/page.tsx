//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\produksi\panen\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Beef,
  Truck,
  Scale,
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

export default function ProduksiPanenPage() {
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
      kode: "PN-24001",
      batch: "BR-24001",
      jumlah: 320,
      bobot: "512 Kg",
      nilai: "Rp 28.400.000",
      status: "Selesai",
    },
    {
      kode: "PN-24002",
      batch: "BR-24003",
      jumlah: 210,
      bobot: "338 Kg",
      nilai: "Rp 18.900.000",
      status: "Proses",
    },
    {
      kode: "PN-24003",
      batch: "BR-24004",
      jumlah: 450,
      bobot: "720 Kg",
      nilai: "Rp 39.600.000",
      status: "Terjadwal",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Panen Produksi"
        subtitle="Kelola jadwal panen, hasil timbang, dan nilai penjualan panen"
        icon={<Beef size={24} />}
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
        <SummaryCard icon={ClipboardCheck} label="Panen Bulan Ini" value="1.240 Ekor" />
        <SummaryCard icon={Scale} label="Bobot Total" value="1.97 Ton" />
        <SummaryCard icon={Wallet} label="Nilai Panen" value="Rp 108 Jt" />
        <SummaryCard icon={Truck} label="Jadwal Aktif" value="3" />
      </div>

      {/* Form + Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form */}
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Input Panen Baru</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Kode Panen" placeholder="PN-24004" />
            <DatePicker label="Tanggal Panen" />

            <TextInput label="Batch / Kode Produksi" placeholder="BR-24008" />

            <SelectInput
              label="Kandang"
              options={[
                { label: "Kandang A", value: "A" },
                { label: "Kandang B", value: "B" },
                { label: "Kandang C", value: "C" },
                { label: "Kandang D", value: "D" },
              ]}
            />

            <TextInput label="Jumlah Panen" placeholder="300" />
            <TextInput label="Bobot Total" placeholder="480 Kg" />

            <TextInput label="Harga Jual" placeholder="Rp 26.500.000" />
            <TextInput label="Pembeli / Mitra" placeholder="PT Segar Jaya" />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Panen pagi hari, kondisi bagus..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Panen"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        {/* Insight */}
        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Panen</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Batch Terbaik</div>
            <div className="text-xl font-bold mt-1">BR-24004</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Avg Harga / Kg</div>
            <div className="text-xl font-bold mt-1">Rp 55.000</div>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 flex gap-3">
            <AlertTriangle size={18} className="text-yellow-600" />
            <p className="text-sm text-yellow-700">
              Jadwalkan panen saat bobot optimal untuk margin terbaik.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Riwayat Panen</h3>
          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kode</th>
                <th className="text-left py-3">Batch</th>
                <th className="text-left py-3">Jumlah</th>
                <th className="text-left py-3">Bobot</th>
                <th className="text-left py-3">Nilai</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kode}</td>
                  <td className="py-3">{row.batch}</td>
                  <td className="py-3">{row.jumlah}</td>
                  <td className="py-3">{row.bobot}</td>
                  <td className="py-3">{row.nilai}</td>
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