//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\investasi\portofolio\page.tsx
//=================================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import {
  Briefcase,
  ArrowLeft,
  Wallet,
  TrendingUp,
  PieChart,
  Users,
  ShieldCheck,
  Activity,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";

export default function InvestasiPortofolioPage() {
  const router = useRouter();
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const rows = [
    {
      nama: "Sapi Potong Premium",
      investor: 42,
      modal: "Rp 980 Jt",
      roi: "+18.4%",
      status: "Sehat",
    },
    {
      nama: "Kambing Qurban",
      investor: 31,
      modal: "Rp 620 Jt",
      roi: "+15.2%",
      status: "Sehat",
    },
    {
      nama: "Ayam Petelur",
      investor: 57,
      modal: "Rp 410 Jt",
      roi: "+11.8%",
      status: "Monitor",
    },
    {
      nama: "Bebek Pedaging",
      investor: 18,
      modal: "Rp 190 Jt",
      roi: "+9.6%",
      status: "Stabil",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Portofolio Investasi"
        subtitle="Pantau performa seluruh paket investasi ternak secara realtime"
        icon={<Briefcase size={24} />}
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
        <SummaryCard icon={Wallet} label="Total AUM" value="Rp 2.20 M" />
        <SummaryCard icon={Users} label="Investor Aktif" value="148" />
        <SummaryCard icon={TrendingUp} label="ROI Rata-rata" value="+13.7%" />
        <SummaryCard icon={PieChart} label="Paket Aktif" value="4" />
      </div>

      {/* Highlight */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <InteractiveCard
          title="Best Performer"
          description="Sapi Potong Premium"
          icon={TrendingUp}
        />
        <InteractiveCard
          title="Risiko Rendah"
          description="Kambing Qurban"
          icon={ShieldCheck}
        />
        <InteractiveCard
          title="Growth Cepat"
          description="Ayam Petelur"
          icon={Activity}
        />
        <InteractiveCard
          title="Stabil Cashflow"
          description="Bebek Pedaging"
          icon={Wallet}
        />
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Komposisi Portofolio</h3>
          <StatusPill label="Realtime" color="green" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[920px]">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Paket</th>
                <th className="text-left py-3">Investor</th>
                <th className="text-left py-3">Modal Kelola</th>
                <th className="text-left py-3">ROI</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.nama}</td>
                  <td className="py-3">{row.investor}</td>
                  <td className="py-3">{row.modal}</td>
                  <td className="py-3 font-semibold text-emerald-600">
                    {row.roi}
                  </td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Sehat"
                          ? "green"
                          : row.status === "Monitor"
                          ? "yellow"
                          : "blue"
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
        Performa portofolio dihitung dari populasi, produksi, penjualan,
        mortalitas, dan cashflow aktual.
      </GlassCard>
    </div>
  );
}