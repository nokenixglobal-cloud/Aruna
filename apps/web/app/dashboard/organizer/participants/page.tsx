//=========================================================
// D:\aruna\apps\web\app\dashboard\organizer\participants\page.tsx
//=========================================================

"use client";

import { Users, CheckCircle2 } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import QuickAction from "@/components/ui/buttons/QuickAction";

export default function OrganizerParticipantsPage() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* HEADER */}
      <PageHeader
        title="Participants Management"
        subtitle="Kelola tenant & seller yang mendaftar pada event Anda"
        icon={<Users size={16} />}
        gradient
        className="mt-5"
      />

      {/* FILTER / EVENT SELECTOR */}
      <GlassCard className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            Peserta Berdasarkan Event
          </h2>
          <p className="text-xs text-gray-500">
            Pilih event untuk melihat daftar peserta yang terdaftar
          </p>
        </div>

        <QuickAction label="Export Data Peserta" icon={CheckCircle2} />
      </GlassCard>

      {/* PARTICIPANT LIST */}
      <GlassCard className="p-5 space-y-6">
        <SectionTitle
          title="Daftar Peserta"
          subtitle="Tenant & seller yang mengikuti event"
        />

        <div className="space-y-4">

          <InteractiveCard className="p-5 flex items-center justify-between">
            <div>
              <div className="font-semibold">Toko Papua Craft</div>
              <div className="text-xs text-gray-500">Kategori: Kerajinan</div>
            </div>
            <div className="text-xs text-green-600 font-medium">Approved</div>
          </InteractiveCard>

          <InteractiveCard className="p-5 flex items-center justify-between">
            <div>
              <div className="font-semibold">Sorong Foodies</div>
              <div className="text-xs text-gray-500">Kategori: Kuliner</div>
            </div>
            <div className="text-xs text-yellow-600 font-medium">Pending</div>
          </InteractiveCard>

        </div>
      </GlassCard>

    </div>
  );
}
