//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\investasi\laporan\page.tsx
//=================================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import {
  FileBarChart2,
  ArrowLeft,
  Wallet,
  TrendingUp,
  Users,
  CalendarDays,
  Download,
  PieChart,
  Activity,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import QuickAction from "@/components/ui/buttons/QuickAction";

export default function InvestasiLaporanPage() {
  const router = useRouter();
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/organisasi/investasi/laporan`;

  const menu = [
    { label: "Export PDF", href: "#", icon: Download },
    { label: "ROI Report", href: "#", icon: TrendingUp },
    { label: "Investor", href: "#", icon: Users },
    { label: "Cashflow", href: "#", icon: Wallet },
  ];

  const rows = [
    {
      periode: "April 2026",
      investor: 186,
      aum: "Rp 2.48 M",
      roi: "+12.4%",
      status: "Published",
    },
    {
      periode: "Maret 2026",
      investor: 172,
      aum: "Rp 2.21 M",
      roi: "+11.8%",
      status: "Published",
    },
    {
      periode: "Februari 2026",
      investor: 160,
      aum: "Rp 1.96 M",
      roi: "+10.9%",
      status: "Archive",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Laporan Investasi"
        subtitle="Analisa performa dana kelolaan, investor, dan profit sharing"
        icon={<FileBarChart2 size={24} />}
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
        <SummaryCard icon={Wallet} label="Total AUM" value="Rp 2.48 M" />
        <SummaryCard icon={Users} label="Investor Aktif" value="186" />
        <SummaryCard icon={TrendingUp} label="ROI Tahunan" value="+18.6%" />
        <SummaryCard icon={CalendarDays} label="Periode Aktif" value="April 2026" />
      </div>

      {/* Quick */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold mb-4 text-gray-700 dark:text-gray-300">
          Akses Cepat
        </h2>

        <div className="flex flex-wrap gap-3">
          {menu.map((item, i) => (
            <QuickAction
              key={i}
              href={item.href}
              icon={item.icon}
              label={item.label}
              variant={i === 0 ? "primary" : "secondary"}
            />
          ))}
        </div>
      </GlassCard>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Ringkasan Kinerja</h3>
            <StatusPill label="Updated" color="green" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Growth Dana</div>
              <div className="text-xl font-bold mt-1">+12.1%</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Profit Dibagi</div>
              <div className="text-xl font-bold mt-1">Rp 486 Jt</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Retention Rate</div>
              <div className="text-xl font-bold mt-1">91%</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Activity size={18} />
            <h3 className="font-semibold text-sm">Insight</h3>
          </div>

          <div className="space-y-3 text-sm">
            <div className="p-3 rounded-xl border">
              Paket sapi masih jadi kontributor profit tertinggi.
            </div>
            <div className="p-3 rounded-xl border">
              Investor baru naik 8% bulan ini.
            </div>
            <div className="p-3 rounded-xl border">
              Withdraw stabil dan likuiditas aman.
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Arsip Periode</h3>
          <StatusPill label="3 Laporan" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[920px]">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Periode</th>
                <th className="text-left py-3">Investor</th>
                <th className="text-left py-3">AUM</th>
                <th className="text-left py-3">ROI</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.periode}</td>
                  <td className="py-3">{row.investor}</td>
                  <td className="py-3">{row.aum}</td>
                  <td className="py-3 font-semibold text-emerald-600">
                    {row.roi}
                  </td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Published" ? "green" : "gray"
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