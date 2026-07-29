//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\investasi\bagi-hasil\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  HandCoins,
  ArrowLeft,
  Wallet,
  Users,
  CalendarDays,
  TrendingUp,
  BadgeDollarSign,
  ShieldCheck,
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

export default function InvestasiBagiHasilPage() {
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
      kode: "BH-24001",
      investor: "Budi Santoso",
      paket: "Sapi Potong Premium",
      nominal: "Rp 4.500.000",
      status: "Dibayar",
    },
    {
      kode: "BH-24002",
      investor: "Rina Amelia",
      paket: "Ayam Petelur",
      nominal: "Rp 1.250.000",
      status: "Proses",
    },
    {
      kode: "BH-24003",
      investor: "PT Nusantara Makmur",
      paket: "Kambing Qurban",
      nominal: "Rp 12.000.000",
      status: "Draft",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Bagi Hasil"
        subtitle="Distribusi keuntungan investor berdasarkan performa usaha"
        icon={<HandCoins size={24} />}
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
        <SummaryCard icon={Wallet} label="Total Dibagikan" value="Rp 486 Jt" />
        <SummaryCard icon={Users} label="Investor Terima" value="164" />
        <SummaryCard icon={CalendarDays} label="Periode Aktif" value="April 2026" />
        <SummaryCard icon={TrendingUp} label="Yield Rata-rata" value="14.8%" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Input Pembagian Profit</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Kode Distribusi" placeholder="BH-24004" />

            <SelectInput
              label="Investor"
              options={[
                { label: "Budi Santoso", value: "budi" },
                { label: "Rina Amelia", value: "rina" },
                { label: "PT Nusantara Makmur", value: "ptnusa" },
              ]}
            />

            <SelectInput
              label="Paket Investasi"
              options={[
                { label: "Sapi Potong Premium", value: "sapi" },
                { label: "Kambing Qurban", value: "kambing" },
                { label: "Ayam Petelur", value: "ayam" },
              ]}
            />

            <DatePicker label="Tanggal Bayar" />

            <TextInput label="Nominal Profit" placeholder="Rp 4.500.000" />

            <SelectInput
              label="Metode Bayar"
              options={[
                { label: "Transfer Bank", value: "bank" },
                { label: "Saldo Internal", value: "saldo" },
                { label: "Cash", value: "cash" },
              ]}
            />
          </div>

          <TextAreaInput
            label="Keterangan"
            placeholder="Profit sharing periode April 2026..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Distribusi"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Cepat</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Paket Tertinggi</div>
            <div className="text-xl font-bold mt-1">Sapi Premium</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Pending Bayar</div>
            <div className="text-xl font-bold mt-1">11 Investor</div>
          </div>

          <div className="rounded-2xl border p-4 flex items-center gap-3">
            <ShieldCheck size={18} />
            <span className="text-sm">
              Distribusi sesuai akad dan rasio sistem.
            </span>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Riwayat Bagi Hasil</h3>
          <StatusPill label="3 Data Terbaru" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[840px]">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kode</th>
                <th className="text-left py-3">Investor</th>
                <th className="text-left py-3">Paket</th>
                <th className="text-left py-3">Nominal</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kode}</td>
                  <td className="py-3">{row.investor}</td>
                  <td className="py-3">{row.paket}</td>
                  <td className="py-3">{row.nominal}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Dibayar"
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