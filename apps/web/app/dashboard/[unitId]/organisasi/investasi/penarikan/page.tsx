//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\investasi\penarikan\page.tsx
//=================================================================================

"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  BanknoteArrowDown,
  ArrowLeft,
  Wallet,
  Users,
  CalendarDays,
  Landmark,
  ShieldCheck,
  Hourglass,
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

export default function InvestasiPenarikanPage() {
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
      kode: "WD-24001",
      investor: "Budi Santoso",
      jenis: "Profit",
      nominal: "Rp 4.500.000",
      status: "Selesai",
    },
    {
      kode: "WD-24002",
      investor: "Rina Amelia",
      jenis: "Sebagian Modal",
      nominal: "Rp 2.000.000",
      status: "Proses",
    },
    {
      kode: "WD-24003",
      investor: "PT Nusantara Makmur",
      jenis: "Full Exit",
      nominal: "Rp 50.000.000",
      status: "Pending",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Penarikan Dana"
        subtitle="Kelola withdraw profit, modal, dan penutupan investasi"
        icon={<BanknoteArrowDown size={24} />}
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
        <SummaryCard icon={Wallet} label="Withdraw Bulan Ini" value="Rp 320 Jt" />
        <SummaryCard icon={Users} label="Permintaan Aktif" value="18" />
        <SummaryCard icon={CalendarDays} label="Diproses Hari Ini" value="7" />
        <SummaryCard icon={Landmark} label="Dana Tersedia" value="Rp 1.2 M" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Form Penarikan</h3>
            <StatusPill label="Ready" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Kode Penarikan" placeholder="WD-24004" />

            <SelectInput
              label="Investor"
              options={[
                { label: "Budi Santoso", value: "budi" },
                { label: "Rina Amelia", value: "rina" },
                { label: "PT Nusantara Makmur", value: "ptnusa" },
              ]}
            />

            <SelectInput
              label="Jenis Penarikan"
              options={[
                { label: "Profit", value: "profit" },
                { label: "Sebagian Modal", value: "partial" },
                { label: "Full Exit", value: "exit" },
              ]}
            />

            <DatePicker label="Tanggal Permintaan" />

            <TextInput label="Nominal" placeholder="Rp 5.000.000" />

            <SelectInput
              label="Metode Transfer"
              options={[
                { label: "Transfer Bank", value: "bank" },
                { label: "Saldo Internal", value: "saldo" },
                { label: "Cash", value: "cash" },
              ]}
            />
          </div>

          <TextAreaInput
            label="Catatan"
            placeholder="Permintaan penarikan investor..."
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <ActionButton
              label={saving ? "Menyimpan..." : "Simpan Permintaan"}
              onClick={handleSave}
            />
            <ActionButton label="Reset" variant="secondary" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Cepat</h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Avg Withdraw</div>
            <div className="text-xl font-bold mt-1">Rp 17.7 Jt</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-gray-500">Pending Approval</div>
            <div className="text-xl font-bold mt-1">5 Request</div>
          </div>

          <div className="rounded-2xl border p-4 flex items-center gap-3">
            <Hourglass size={18} />
            <span className="text-sm">
              SLA pencairan maksimal 2x24 jam kerja.
            </span>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Riwayat Penarikan</h3>
          <StatusPill label="3 Data Terbaru" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[840px]">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Kode</th>
                <th className="text-left py-3">Investor</th>
                <th className="text-left py-3">Jenis</th>
                <th className="text-left py-3">Nominal</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.kode}</td>
                  <td className="py-3">{row.investor}</td>
                  <td className="py-3">{row.jenis}</td>
                  <td className="py-3">{row.nominal}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Selesai"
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