//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\investasi\setoran\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Wallet,
  ArrowLeft,
  Landmark,
  Receipt,
  CalendarDays,
  CircleDollarSign,
  Activity,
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

export default function InvestasiSetoranPage() {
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
      kode: "STR-24001",
      investor: "Budi Santoso",
      paket: "Sapi Potong Premium",
      nominal: "Rp 25.000.000",
      status: "Selesai",
    },
    {
      kode: "STR-24002",
      investor: "Rina Amelia",
      paket: "Ayam Petelur",
      nominal: "Rp 10.000.000",
      status: "Verifikasi",
    },
    {
      kode: "STR-24003",
      investor: "PT Nusantara Makmur",
      paket: "Kambing Qurban",
      nominal: "Rp 75.000.000",
      status: "Pending",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Setoran Investasi"
        subtitle="Pencatatan dana masuk investor dan validasi pembayaran"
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

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard icon={CircleDollarSign} label="Setoran Hari Ini" value="Rp 110 Jt" />
        <SummaryCard icon={CalendarDays} label="Bulan Ini" value="Rp 640 Jt" />
        <SummaryCard icon={Landmark} label="Investor Transfer" value="38" />
        <SummaryCard icon={Receipt} label="Transaksi" value="126" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Input Setoran Baru</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Kode Transaksi" placeholder="STR-24004" />

            <SelectInput
              label="Nama Investor"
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

            <DatePicker label="Tanggal Transfer" />

            <TextInput label="Nominal Setoran" placeholder="Rp 25.000.000" />

            <SelectInput
              label="Metode Pembayaran"
              options={[
                { label: "Transfer Bank", value: "bank" },
                { label: "Cash", value: "cash" },
                { label: "QRIS", value: "qris" },
              ]}
            />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Upload bukti transfer / catatan admin..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Setoran"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Analisa Cepat</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Rata-rata Setoran</div>
            <div className="text-xl font-bold mt-1">Rp 17.8 Jt</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Pending Validasi</div>
            <div className="text-xl font-bold mt-1">7 Transaksi</div>
          </div>

          <div className="rounded-2xl border p-4 flex items-center gap-3">
            <Activity size={18} />
            <span className="text-sm">
              Arus dana naik 14% dibanding bulan lalu.
            </span>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Riwayat Setoran</h3>
          <StatusPill label="3 Data Terbaru" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[820px]">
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