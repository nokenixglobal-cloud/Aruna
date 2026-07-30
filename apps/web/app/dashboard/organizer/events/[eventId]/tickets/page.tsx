//=====================================================
// apps\web\app\dashboard\organizer\events\[eventId]\tickets\page.tsx
//=====================================================

"use client";

import { usePathname } from "next/navigation";

import { Ticket, ScanLine } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import QuickAction from "@/components/ui/buttons/QuickAction";

export default function OrganizerTicketsPage() {
  const pathname = usePathname();
  const match = pathname.match(/\/events\/([^/]+)/);
  const eventId = match?.[1];
    
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* HEADER */}
      <PageHeader
        title="Tickets & Visitors"
        subtitle="Pantau penjualan tiket dan aktivitas pengunjung event"
        icon={<Ticket size={16} />}
        gradient
        className="mt-5"
      />

      {/* PRIMARY CONTROL */}
      <GlassCard className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            Monitoring Tiket Event
          </h2>
          <p className="text-xs text-gray-500">
            Lihat tiket terjual, status check-in, dan data pengunjung
          </p>
        </div>

        <QuickAction
          label="Scan Check-In"
          icon={ScanLine}
          href={`/dashboard/organizer/events/${eventId}/tickets/scan`}
          primary
        />
      </GlassCard>

      {/* TICKET TYPES / STATUS */}
      <GlassCard className="p-5 space-y-6">
        <SectionTitle
          title="Jenis Tiket"
          subtitle="Distribusi tiket yang tersedia pada event"
        />

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">

          <InteractiveCard className="p-6 space-y-2">
            <div className="font-semibold">Regular Pass</div>
            <div className="text-xs text-gray-500">Terjual: 820</div>
            <div className="text-xs text-gray-400">Check-in: 540</div>
          </InteractiveCard>

          <InteractiveCard className="p-6 space-y-2">
            <div className="font-semibold">VIP Access</div>
            <div className="text-xs text-gray-500">Terjual: 210</div>
            <div className="text-xs text-gray-400">Check-in: 180</div>
          </InteractiveCard>

          <InteractiveCard className="p-6 space-y-2">
            <div className="font-semibold">Exhibitor Pass</div>
            <div className="text-xs text-gray-500">Terjual: 90</div>
            <div className="text-xs text-gray-400">Check-in: 70</div>
          </InteractiveCard>

        </div>
      </GlassCard>

    </div>
  );
}
