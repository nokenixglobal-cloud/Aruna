//===================================================
// D:\aruna\apps\web\app\dashboard\organizer\page.tsx
//===================================================

"use client";

import { CalendarDays, Ticket, Users, Store, Settings } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import QuickAction from "@/components/ui/buttons/QuickAction";

export default function OrganizerDashboardPage() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dashboard Organizer"
        subtitle="Pusat kendali event, tenant, tiket, dan aktivitas penyelenggaraan"
        icon={<CalendarDays size={16} />}
        gradient
        className="mt-5"
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard icon={CalendarDays} label="Total Event" value="4" />
        <SummaryCard icon={Store} label="Tenant Bergabung" value="86" />
        <SummaryCard icon={Ticket} label="Kupon Terjual" value="1.240" />
        <SummaryCard icon={Users} label="Pengunjung" value="8.320" />
      </div>

      {/* ================= QUICK ACTION ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Aksi Cepat Organizer
        </h2>

        <div className="flex flex-wrap gap-3">
          <QuickAction
            label="Buat Event Baru"
            href="/dashboard/organizer/events/create"
            primary
          />
          <QuickAction
            label="Lihat Semua Event"
            href="/dashboard/organizer/events"
          />
          <QuickAction
            label="Kelola Peserta"
            href="/dashboard/organizer/participants"
          />
          <QuickAction
            label="Lihat Laporan"
            href="/dashboard/organizer/reports"
          />
        </div>
      </GlassCard>

      {/* ================= EVENT LIST ================= */}
      <GlassCard className="p-5 space-y-6">
        <SectionTitle
          title="Event Anda"
          subtitle="Event yang sedang berjalan maupun yang telah selesai dikelola"
        />

        <div className="grid md:grid-cols-2 gap-6">
          <InteractiveCard className="p-7 space-y-3">
            <div className="font-semibold">Papua Expo 2026</div>
            <div className="text-xs text-gray-500">Status: Aktif</div>
          </InteractiveCard>

          <InteractiveCard className="p-7 space-y-3">
            <div className="font-semibold">Sorong Culinary Fair</div>
            <div className="text-xs text-gray-500">Status: Selesai</div>
          </InteractiveCard>
        </div>
      </GlassCard>

      {/* ================= INFO FOOTER ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Settings size={14} />
          Seluruh data event, tenant, dan transaksi tersinkron real-time dengan sistem.
        </div>
      </GlassCard>

    </div>
  );
}
