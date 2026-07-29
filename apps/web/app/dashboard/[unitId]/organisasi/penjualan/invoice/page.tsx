//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\penjualan\invoice\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Receipt,
  Wallet,
  CalendarDays,
  FileCheck,
  BadgeDollarSign,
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

export default function PenjualanInvoicePage() {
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
      kode: "INV-24001",
      customer: "PT Segar Jaya",
      nilai: "Rp 28.400.000",
      jatuhTempo: "25 Apr 2026",
      status: "Belum Bayar",
    },
    {
      kode: "INV-24002",
      customer: "CV Pangan Makmur",
      nilai: "Rp 19.800.000",
      jatuhTempo: "22 Apr 2026",
      status: "Lunas",
    },
    {
      kode: "INV-24003",
      customer: "UD Nusantara",
      nilai: "Rp 6.400.000",
      jatuhTempo: "28 Apr 2026",
      status: "Sebagian",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Invoice Penjualan"
        subtitle="Kelola tagihan customer, jatuh tempo, dan status invoice"
        icon={<Receipt size={24} />}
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
        <SummaryCard icon={Receipt} label="Invoice Aktif" value="17" />
        <SummaryCard icon={Wallet} label="Total Tagihan" value="Rp 72 Jt" />
        <SummaryCard icon={FileCheck} label="Lunas Bulan Ini" value="21" />
        <SummaryCard icon={CalendarDays} label="Jatuh Tempo" value="3" />
      </div>

      {/* Form + Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Buat Invoice</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Nomor Invoice" placeholder="INV-24004" />
            <DatePicker label="Tanggal Invoice" />

            <TextInput label="Customer" placeholder="PT Segar Jaya" />
            <TextInput label="Referensi Order" placeholder="SO-24004" />

            <TextInput label="Nilai Tagihan" placeholder="Rp 24.500.000" />
            <DatePicker label="Jatuh Tempo" />

            <SelectInput
              label="Metode Pembayaran"
              options={[
                { label: "Transfer", value: "tf" },
                { label: "Tunai", value: "cash" },
                { label: "Tempo", value: "tempo" },
              ]}
            />

            <SelectInput
              label="Status"
              options={[
                { label: "Belum Bayar", value: "unpaid" },
                { label: "Sebagian", value: "partial" },
                { label: "Lunas", value: "paid" },
              ]}
            />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Invoice terkait pengiriman batch BR-24008..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Invoice"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Tagihan</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Piutang Tertinggi</div>
            <div className="text-xl font-bold mt-1">PT Segar Jaya</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Rata-rata Tempo</div>
            <div className="text-xl font-bold mt-1">14 Hari</div>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 flex gap-3">
            <AlertTriangle size={18} className="text-yellow-600" />
            <p className="text-sm text-yellow-700">
              Follow-up invoice mendekati jatuh tempo untuk menjaga cashflow.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Daftar Invoice</h3>
          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Invoice</th>
                <th className="text-left py-3">Customer</th>
                <th className="text-left py-3">Nilai</th>
                <th className="text-left py-3">Jatuh Tempo</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kode}</td>
                  <td className="py-3">{row.customer}</td>
                  <td className="py-3">{row.nilai}</td>
                  <td className="py-3">{row.jatuhTempo}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Lunas"
                          ? "green"
                          : row.status === "Sebagian"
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