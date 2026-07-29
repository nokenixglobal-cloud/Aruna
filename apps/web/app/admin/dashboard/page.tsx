// ===============================================
// D:\aruna\apps\web\app\admin\dashboard\page.tsx
// ===============================================

"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StatCard from "@/components/ui/cards/StatCard";

// === Grafik ===
import BarChartUsage from "@/components/ui/charts/BarChartUsage";
import LollipopChartUsage from "@/components/ui/charts/LollipopChartUsage";

// === AI ADMIN PANEL ===
import AIAdminPanel from "../components/AIAdminPanel";

import {
  Users, UserCheck, Clock3, Building2, Wallet, Receipt, Coins,
} from "lucide-react";

import { BENTUK_COMPANY_MASTER } from "@/constants/bentukCompany";
import { BIDANG_USAHA_MASTER } from "@/constants/bidangUsaha";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

        const [
          resStats,
          resCompanyCount,
          resCompanyFormUsage,
          resBusinessUsage,
        ] = await Promise.all([
          fetch(`${API}/system/dashboard/stats`, { credentials: "include" }),
          fetch(`${API}/dbq/company/count`, { credentials: "include" }),
          fetch(`${API}/dbq/company/forms`, { credentials: "include" }),
          fetch(`${API}/dbq/business/usage`, { credentials: "include" }),
        ]);

        const jsonStats  = await resStats.json();
        const formUsage  = await resCompanyFormUsage.json();
        const bizUsage   = await resBusinessUsage.json();

        const payload = jsonStats;

        const normalized = payload ? {
          total_users: payload.total_users ?? payload.stats?.total_users ?? 0,
          active_users: payload.active_users ?? payload.stats?.active_users ?? 0,
          pending_setup: payload.pending_setup ?? payload.stats?.pending_setup ?? 0,
          waiting_approval: payload.waiting_approval ?? payload.stats?.waiting_approval ?? 0,
          total_unit_usaha: payload.total_unit_usaha ?? payload.stats?.total_unit_usaha ?? 0,
          total_payments:
            payload.total_payments ??
            payload.stats?.total_payments ??
            payload.total_payment_in ??
            payload.stats?.total_payment_in ??
            payload.payments_total ??
            0,
          total_transactions:
            payload.total_transactions ??
            payload.stats?.total_transactions ??
            payload.transaction_count ??
            payload.stats?.transaction_count ??
            payload.transactions_total ??
            0,
          total_deposit:
            payload.total_deposit ??
            payload.stats?.total_deposit ??
            payload.deposit_total ??
            0,
          monthly_users: payload.monthly_users ?? payload.stats?.monthly_users ?? [],
          monthly_payments: payload.monthly_payments ?? payload.stats?.monthly_payments ?? [],
          company_forms_usage: payload.company_forms_usage ?? payload.stats?.company_forms_usage ?? [],
          business_fields_usage: payload.business_fields_usage ?? payload.stats?.business_fields_usage ?? [],
        } : {};

        const companyFormsFull = BENTUK_COMPANY_MASTER.map((item) => {
          const found = normalized.company_forms_usage?.find((x:any) => x.kode === item.kode);
          return {
            kode: item.kode,
            nama: item.nama,
            total: found?.total ?? 0,
          };
        });

        const businessFull = BIDANG_USAHA_MASTER.map((item) => {
          const found = normalized.business_fields_usage?.find((x:any) => x.kode === item.kode);
          return {
            kode: item.kode,
            nama: item.name,
            total: found?.total ?? 0,
          };
        });

        setStats({
          ...normalized,
          company_forms_usage: companyFormsFull,
          business_fields_usage: businessFull,
        });

      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const safe = (v:any)=>typeof v==="number"?v:(v?Number(v):0);

  if (loading) return <div className="p-10 animate-pulse">Memuat statistik...</div>;

  return (
    <div className="px-2 pb-24 space-y-8">
      <PageHeader title="Dashboard Administrasi"
        subtitle="Pemantauan menyeluruh aktivitas sistem, user, pembayaran & unit usaha."
        gradient className="mt-5"
      />

      {/* ===== 4 KARTU RINGKASAN ===== */}
      <GlassCard className="p-6 space-y-4">
        <h2 className="text-lg font-semibold">Ringkasan Aktivitas</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          <StatCard title="Total User" value={safe(stats.total_users)} icon={<Users />} />
          <StatCard title="Menunggu Verifikasi" value={safe(stats.waiting_approval)} icon={<Clock3 />} />
          <StatCard title="User Aktif" value={safe(stats.active_users)} icon={<UserCheck />} />
          <StatCard title="Total Unit Usaha" value={safe(stats.total_unit_usaha)} icon={<Building2 />} />
        </div>
      </GlassCard>

      {/* ===== STATISTIK KEUANGAN ===== */}
      <GlassCard className="p-6 space-y-4">
        <h2 className="text-lg font-semibold">Statistik Keuangan & Operasional</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          <SummaryCard icon={<Wallet />} title="Total Pembayaran Masuk"
            value={`Rp ${safe(stats.total_payments).toLocaleString("id-ID")}`} />
          <SummaryCard icon={<Receipt />} title="Total Transaksi"
            value={safe(stats.total_transactions)} />
          <SummaryCard icon={<Coins />} title="Total Deposit User"
            value={`Rp ${safe(stats.total_deposit).toLocaleString("id-ID")}`} />
        </div>
      </GlassCard>

      {/* ===== GRAFIK: DISTRIBUSI & BIDANG USAHA ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* KIRI — PREMIUM (Lollipop) */}
        <GlassCard className="p-6 space-y-4">
          <h2 className="text-lg font-semibold mb-2">
            Distribusi Bentuk Badan Usaha
          </h2>
          <LollipopChartUsage data={stats.company_forms_usage} />
        </GlassCard>

        {/* KANAN — BAR */}
        <GlassCard className="p-6 space-y-4">
          <h2 className="text-lg font-semibold mb-2">
            Penggunaan Bidang Usaha
          </h2>
          <BarChartUsage data={stats.business_fields_usage} />
        </GlassCard>

      </div>

      {/* ===== FOOTER ===== */}
      <GlassCard className="p-4 text-xs text-center opacity-70">
        Sistem Administrasi Aruna • PT Nokenik Global • 2025
      </GlassCard>

      {/* ====== AI ADMIN PANEL (tetap fixed di kanan layar) ====== */}
      <AIAdminPanel />
    </div>
  );
}
