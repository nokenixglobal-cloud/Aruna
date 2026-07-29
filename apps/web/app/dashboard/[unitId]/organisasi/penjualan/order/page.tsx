//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\penjualan\order\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ClipboardList,
  ShoppingCart,
  Truck,
  PackageCheck,
  Wallet,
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

export default function PenjualanOrderPage() {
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
      kode: "SO-24001",
      customer: "PT Segar Jaya",
      item: "Ayam Panen",
      qty: "320 Ekor",
      nilai: "Rp 28.4 Jt",
      status: "Diproses",
    },
    {
      kode: "SO-24002",
      customer: "CV Pangan Makmur",
      item: "Telur Grade A",
      qty: "500 Tray",
      nilai: "Rp 19.8 Jt",
      status: "Siap Kirim",
    },
    {
      kode: "SO-24003",
      customer: "UD Nusantara",
      item: "Susu Segar",
      qty: "800 L",
      nilai: "Rp 6.4 Jt",
      status: "Pending",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Sales Order"
        subtitle="Kelola pesanan customer, pengiriman, dan proses fulfillment"
        icon={<ClipboardList size={24} />}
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
        <SummaryCard icon={ShoppingCart} label="Order Aktif" value="14" />
        <SummaryCard icon={Wallet} label="Nilai Order" value="Rp 126 Jt" />
        <SummaryCard icon={Truck} label="Siap Kirim" value="5" />
        <SummaryCard icon={PackageCheck} label="Selesai Bulan Ini" value="27" />
      </div>

      {/* Form + Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Buat Sales Order</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Kode Order" placeholder="SO-24004" />
            <DatePicker label="Tanggal Order" />

            <TextInput label="Customer" placeholder="PT Segar Jaya" />

            <SelectInput
              label="Produk"
              options={[
                { label: "Ayam Panen", value: "ayam" },
                { label: "Telur", value: "telur" },
                { label: "Susu", value: "susu" },
                { label: "Ternak Hidup", value: "hidup" },
              ]}
            />

            <TextInput label="Jumlah" placeholder="300 Ekor" />
            <TextInput label="Harga Total" placeholder="Rp 27.000.000" />

            <DatePicker label="Tanggal Kirim" />
            <SelectInput
              label="Status"
              options={[
                { label: "Pending", value: "pending" },
                { label: "Diproses", value: "proses" },
                { label: "Siap Kirim", value: "kirim" },
              ]}
            />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Pengiriman pagi hari, kendaraan box..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Order"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Order</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Produk Terlaris</div>
            <div className="text-xl font-bold mt-1">Ayam Panen</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Top Customer</div>
            <div className="text-xl font-bold mt-1">PT Segar Jaya</div>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 flex gap-3">
            <AlertTriangle size={18} className="text-yellow-600" />
            <p className="text-sm text-yellow-700">
              Pastikan stok produksi cukup sebelum konfirmasi order.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Daftar Sales Order</h3>
          <StatusPill label="Realtime" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kode</th>
                <th className="text-left py-3">Customer</th>
                <th className="text-left py-3">Item</th>
                <th className="text-left py-3">Qty</th>
                <th className="text-left py-3">Nilai</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kode}</td>
                  <td className="py-3">{row.customer}</td>
                  <td className="py-3">{row.item}</td>
                  <td className="py-3">{row.qty}</td>
                  <td className="py-3">{row.nilai}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Siap Kirim"
                          ? "green"
                          : row.status === "Diproses"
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