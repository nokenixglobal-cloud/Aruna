//=====================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\page.tsx
//=====================================================

"use client";

import {
  Users,
  Wallet,
  Scale,
  Settings2,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StatCard from "@/components/ui/cards/StatCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import TotalsSection from "@/components/ui/common/TotalsSection";
import KeyValueRow from "@/components/ui/common/KeyValueRow";

export default function DashboardAnggotaShu() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Anggota & SHU"
        subtitle="Command dashboard keanggotaan dan hak ekonomi koperasi"
        icon={<Users size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= KPI UTAMA ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          icon={Users}
          label="Total Anggota"
          value="128"
          accent="indigo"
        />
        <SummaryCard
          icon={Wallet}
          label="Total Simpanan"
          value="Rp 5,1 M"
          accent="emerald"
        />
        <SummaryCard
          icon={Scale}
          label="SHU Tahun Berjalan"
          value="Rp 820 Jt"
          accent="cyan"
        />
        <SummaryCard
          icon={Settings2}
          label="Tahun Buku Aktif"
          value="2025"
          accent="amber"
        />
      </div>

      {/* ================= STATUS STRATEGIS ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Status SHU"
          value="Terkunci"
          icon={<ShieldCheck size={18} />}
        />
        <StatCard
          title="Pertumbuhan Anggota"
          value="+12%"
          icon={<TrendingUp size={18} />}
        />
        <StatCard
          title="Kesiapan RAT"
          value="Siap Disahkan"
          icon={<ShieldCheck size={18} />}
        />
      </div>

      {/* ================= INSIGHT KOPERASI ================= */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* LEFT */}
        <div className="xl:col-span-2">
          <GlassCard>
            <ActionBar
              title="Insight Keanggotaan"
              subtitle="Kondisi real-time anggota koperasi"
            />

            <div className="mt-4 space-y-2">
              <KeyValueRow label="Anggota Aktif" value="120 Orang" />
              <KeyValueRow label="Anggota Pasif" value="6 Orang" />
              <KeyValueRow label="Anggota Keluar" value="2 Orang" />
              <KeyValueRow label="Pertambahan Anggota Tahun Ini" value="+14 Orang" />
            </div>
          </GlassCard>
        </div>

        {/* RIGHT */}
        <div>
          <GlassCard>
            <ActionBar
              title="Insight SHU"
              subtitle="Distribusi dan status SHU"
            />

            <TotalsSection
              className="mt-4"
              items={[
                { label: "Total SHU", value: "Rp 820 Jt" },
                { label: "SHU Sudah Dibagikan", value: "Rp 600 Jt" },
                { label: "SHU Belum Dibagikan", value: "Rp 220 Jt" },
              ]}
            />
          </GlassCard>
        </div>
      </div>

      {/* ================= SISTEM STATUS ================= */}
      <GlassCard>
        <ActionBar
          title="Status Sistem"
          subtitle="Validasi modul Anggota & SHU"
        />

        <TotalsSection
          items={[
            { label: "Data Anggota", value: "Sinkron" },
            { label: "Mutasi Anggota", value: "Tercatat" },
            { label: "Perhitungan SHU", value: "Final & Terkunci" },
            { label: "RAT", value: "Siap Digelar" },
          ]}
        />
      </GlassCard>

    </div>
  );
}
