//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\customer\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import {
  Users,
  UserPlus,
  Building2,
  Phone,
  MapPin,
  Wallet,
  Star,
  Search,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SelectInput from "@/components/ui/forms/SelectInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SearchInput from "@/components/ui/forms/SearchInput";
import StatusPill from "@/components/ui/common/StatusPill";

export default function CustomerPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  const [saving, setSaving] = useState(false);

  if (!unitId) return null;

  async function handleSave() {
    setSaving(true);
    setTimeout(() => setSaving(false), 1200);
  }

  const customers = [
    {
      nama: "PT Segar Jaya",
      tipe: "Distributor",
      kota: "Sorong",
      transaksi: "Rp 182 Jt",
      status: "VIP",
    },
    {
      nama: "CV Pangan Makmur",
      tipe: "Retail",
      kota: "Manokwari",
      transaksi: "Rp 126 Jt",
      status: "Aktif",
    },
    {
      nama: "UD Nusantara",
      tipe: "Reseller",
      kota: "Fakfak",
      transaksi: "Rp 64 Jt",
      status: "Prospek",
    },
    {
      nama: "Toko Berkah",
      tipe: "Retail",
      kota: "Kaimana",
      transaksi: "Rp 24 Jt",
      status: "Aktif",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Master Customer"
        subtitle="Pusat data pelanggan untuk penjualan, CRM, invoice, dan relasi bisnis"
        icon={<Users size={24} />}
        gradient
        className="mt-3"
      />

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard icon={Users} label="Total Customer" value="38" />
        <SummaryCard icon={UserPlus} label="Baru Bulan Ini" value="6" />
        <SummaryCard icon={Wallet} label="Nilai Transaksi" value="Rp 486 Jt" />
        <SummaryCard icon={Star} label="VIP Customer" value="8" />
      </div>

      {/* Input + Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form */}
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Tambah Customer Baru</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Nama Customer" placeholder="PT Segar Jaya" />
            <SelectInput
              label="Kategori"
              options={[
                { label: "Distributor", value: "dist" },
                { label: "Retail", value: "retail" },
                { label: "Reseller", value: "reseller" },
                { label: "Individu", value: "personal" },
              ]}
            />

            <TextInput label="PIC / Kontak" placeholder="Bapak Andi" />
            <TextInput label="No Telepon" placeholder="0812xxxxxxx" />

            <TextInput label="Email" placeholder="sales@email.com" />
            <TextInput label="Kota" placeholder="Sorong" />
          </div>

          <TextAreaInput
            label="Alamat / Catatan"
            placeholder="Alamat lengkap customer..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Customer"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        {/* Side */}
        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight CRM</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Area Terbesar</div>
            <div className="text-xl font-bold mt-1">Sorong</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Repeat Order</div>
            <div className="text-xl font-bold mt-1">68%</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Avg Transaksi</div>
            <div className="text-xl font-bold mt-1">Rp 15.6 Jt</div>
          </div>
        </GlassCard>
      </div>

      {/* Search + Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <h3 className="font-semibold text-sm">Database Customer</h3>

          <div className="w-full md:w-[320px]">
            <SearchInput placeholder="Cari customer..." icon={Search} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Nama</th>
                <th className="text-left py-3">Tipe</th>
                <th className="text-left py-3">Kota</th>
                <th className="text-left py-3">Transaksi</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {customers.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.nama}</td>
                  <td className="py-3">{row.tipe}</td>
                  <td className="py-3">{row.kota}</td>
                  <td className="py-3">{row.transaksi}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "VIP"
                          ? "green"
                          : row.status === "Aktif"
                          ? "blue"
                          : "yellow"
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Footer */}
      <GlassCard className="p-5 text-sm text-gray-600 dark:text-gray-400">
        Customer global ini terhubung ke penjualan, invoice, pembayaran, dan laporan.
      </GlassCard>
    </div>
  );
}