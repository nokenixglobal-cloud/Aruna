//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\investasi\paket\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  PiggyBank,
  ArrowLeft,
  PlusCircle,
  Wallet,
  CalendarDays,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SelectInput from "@/components/ui/forms/SelectInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import StatusPill from "@/components/ui/common/StatusPill";

export default function InvestasiPaketPage() {
  const router = useRouter();
  const params = useParams();
  const unitId = params?.unitId as string;

  const [saving, setSaving] = useState(false);

  if (!unitId) return null;

  async function handleSave() {
    setSaving(true);
    setTimeout(() => setSaving(false), 1200);
  }

  const rows = [
    {
      nama: "Sapi Potong Premium",
      modal: "Rp 10.000.000",
      tenor: "6 Bulan",
      roi: "18%",
      status: "Aktif",
    },
    {
      nama: "Kambing Qurban",
      modal: "Rp 5.000.000",
      tenor: "4 Bulan",
      roi: "15%",
      status: "Aktif",
    },
    {
      nama: "Ayam Petelur",
      modal: "Rp 2.000.000",
      tenor: "3 Bulan",
      roi: "12%",
      status: "Draft",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Paket Investasi"
        subtitle="Kelola produk investasi ternak dan simulasi keuntungan"
        icon={<PiggyBank size={24} />}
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

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard icon={PlusCircle} label="Total Paket" value="24" />
        <SummaryCard icon={Wallet} label="Dana Target" value="Rp 3.8 M" />
        <SummaryCard icon={CalendarDays} label="Paket Berjalan" value="18" />
        <SummaryCard icon={TrendingUp} label="ROI Rata-rata" value="15.6%" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Buat Paket Baru</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Nama Paket" placeholder="Sapi Potong Premium" />

            <SelectInput
              label="Jenis Hewan"
              options={[
                { label: "Sapi", value: "sapi" },
                { label: "Kambing", value: "kambing" },
                { label: "Ayam", value: "ayam" },
                { label: "Bebek", value: "bebek" },
              ]}
            />

            <TextInput label="Minimal Investasi" placeholder="Rp 5.000.000" />
            <TextInput label="Target ROI (%)" placeholder="15" />

            <TextInput label="Tenor" placeholder="6 Bulan" />
            <TextInput label="Kuota Investor" placeholder="50 Orang" />
          </div>

          <TextAreaInput
            label="Deskripsi Paket"
            placeholder="Investasi penggemukan sapi premium dengan siklus 6 bulan..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Paket"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Cepat</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Paket Terlaris</div>
            <div className="text-xl font-bold mt-1">Kambing Qurban</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Dana Terkumpul</div>
            <div className="text-xl font-bold mt-1">Rp 2.1 M</div>
          </div>

          <div className="rounded-2xl border p-4 flex items-center gap-3">
            <ShieldCheck size={18} />
            <span className="text-sm">
              Semua paket aktif sudah tervalidasi legal.
            </span>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Daftar Paket</h3>
          <StatusPill label="3 Data Terbaru" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[760px]">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Nama Paket</th>
                <th className="text-left py-3">Modal</th>
                <th className="text-left py-3">Tenor</th>
                <th className="text-left py-3">ROI</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.nama}</td>
                  <td className="py-3">{row.modal}</td>
                  <td className="py-3">{row.tenor}</td>
                  <td className="py-3">{row.roi}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={row.status === "Aktif" ? "green" : "gray"}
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