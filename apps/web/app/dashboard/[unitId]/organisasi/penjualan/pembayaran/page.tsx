//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\penjualan\pembayaran\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Wallet,
  Landmark,
  BadgeCheck,
  ReceiptText,
  CalendarCheck,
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

export default function PenjualanPembayaranPage() {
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
      kode: "PAY-24001",
      invoice: "INV-24001",
      customer: "PT Segar Jaya",
      nominal: "Rp 10.000.000",
      metode: "Transfer",
      status: "Terkonfirmasi",
    },
    {
      kode: "PAY-24002",
      invoice: "INV-24003",
      customer: "UD Nusantara",
      nominal: "Rp 3.000.000",
      metode: "Tunai",
      status: "Pending",
    },
    {
      kode: "PAY-24003",
      invoice: "INV-24002",
      customer: "CV Pangan Makmur",
      nominal: "Rp 19.800.000",
      metode: "Transfer",
      status: "Terkonfirmasi",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Pembayaran Penjualan"
        subtitle="Catat penerimaan pembayaran, verifikasi transaksi, dan cashflow"
        icon={<Wallet size={24} />}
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
        <SummaryCard icon={Wallet} label="Masuk Bulan Ini" value="Rp 414 Jt" />
        <SummaryCard icon={ReceiptText} label="Transaksi" value="31" />
        <SummaryCard icon={BadgeCheck} label="Terkonfirmasi" value="28" />
        <SummaryCard icon={CalendarCheck} label="Pending" value="3" />
      </div>

      {/* Form + Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Input Pembayaran</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Kode Pembayaran" placeholder="PAY-24004" />
            <DatePicker label="Tanggal Bayar" />

            <TextInput label="Nomor Invoice" placeholder="INV-24004" />
            <TextInput label="Customer" placeholder="PT Segar Jaya" />

            <TextInput label="Nominal" placeholder="Rp 12.500.000" />

            <SelectInput
              label="Metode"
              options={[
                { label: "Transfer", value: "tf" },
                { label: "Tunai", value: "cash" },
                { label: "QRIS", value: "qris" },
                { label: "Giro", value: "giro" },
              ]}
            />

            <TextInput label="Bank / Sumber Dana" placeholder="BCA" />

            <SelectInput
              label="Status"
              options={[
                { label: "Pending", value: "pending" },
                { label: "Terkonfirmasi", value: "ok" },
                { label: "Ditolak", value: "reject" },
              ]}
            />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Pembayaran termin pertama..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Pembayaran"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Cashflow</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Metode Dominan</div>
            <div className="text-xl font-bold mt-1">Transfer</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Top Payer</div>
            <div className="text-xl font-bold mt-1">PT Segar Jaya</div>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 flex gap-3">
            <AlertTriangle size={18} className="text-yellow-600" />
            <p className="text-sm text-yellow-700">
              Segera follow-up pembayaran pending untuk menjaga arus kas.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Riwayat Pembayaran</h3>
          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kode</th>
                <th className="text-left py-3">Invoice</th>
                <th className="text-left py-3">Customer</th>
                <th className="text-left py-3">Nominal</th>
                <th className="text-left py-3">Metode</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kode}</td>
                  <td className="py-3">{row.invoice}</td>
                  <td className="py-3">{row.customer}</td>
                  <td className="py-3">{row.nominal}</td>
                  <td className="py-3">{row.metode}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Terkonfirmasi"
                          ? "green"
                          : row.status === "Pending"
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