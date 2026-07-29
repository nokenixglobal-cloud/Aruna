//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\laporan\penjualan\page.tsx
//=================================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import {
  ShoppingBag,
  Wallet,
  Receipt,
  Users,
  TrendingUp,
  BadgeDollarSign,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function LaporanPenjualanPage() {
  const router = useRouter();   
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const rows = [
    {
      customer: "PT Segar Jaya",
      transaksi: 12,
      omzet: "Rp 182 Jt",
      piutang: "Rp 24 Jt",
      status: "Top Buyer",
    },
    {
      customer: "CV Pangan Makmur",
      transaksi: 9,
      omzet: "Rp 126 Jt",
      piutang: "Rp 0",
      status: "Lunas",
    },
    {
      customer: "UD Nusantara",
      transaksi: 6,
      omzet: "Rp 64 Jt",
      piutang: "Rp 8 Jt",
      status: "Aktif",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Laporan Penjualan"
        subtitle="Analisa omzet, customer, invoice, piutang, dan performa penjualan"
        icon={<ShoppingBag size={24} />}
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
        <SummaryCard icon={Wallet} label="Omzet Bulan Ini" value="Rp 486 Jt" />
        <SummaryCard icon={Receipt} label="Invoice Aktif" value="17" />
        <SummaryCard icon={Users} label="Customer Aktif" value="38" />
        <SummaryCard icon={TrendingUp} label="Growth Sales" value="+12%" />
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm">Ringkasan Penjualan</h3>
            <StatusPill label="Live Report" color="green" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Piutang Berjalan</div>
              <div className="text-xl font-bold mt-1">Rp 72 Jt</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Invoice Lunas</div>
              <div className="text-xl font-bold mt-1">84%</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Avg Order Value</div>
              <div className="text-xl font-bold mt-1">Rp 15.6 Jt</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Repeat Order</div>
              <div className="text-xl font-bold mt-1">68%</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Sales</h3>

          <div className="rounded-2xl border p-4 flex gap-3">
            <BadgeDollarSign size={18} />
            <p className="text-sm">
              PT Segar Jaya menyumbang omzet terbesar.
            </p>
          </div>

          <div className="rounded-2xl border p-4 flex gap-3">
            <Receipt size={18} />
            <p className="text-sm">
              3 invoice mendekati jatuh tempo.
            </p>
          </div>

          <div className="rounded-2xl border p-4 flex gap-3">
            <TrendingUp size={18} />
            <p className="text-sm">
              Penjualan tumbuh konsisten 3 bulan terakhir.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Per Customer</h3>
          <StatusPill label="Updated" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Customer</th>
                <th className="text-left py-3">Transaksi</th>
                <th className="text-left py-3">Omzet</th>
                <th className="text-left py-3">Piutang</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.customer}</td>
                  <td className="py-3">{row.transaksi}</td>
                  <td className="py-3">{row.omzet}</td>
                  <td className="py-3">{row.piutang}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Top Buyer"
                          ? "green"
                          : row.status === "Lunas"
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
    </div>
  );
}