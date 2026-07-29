//==============================================
// D:\aruna\apps\web\app\dashboard\organizer\events\page.tsx
//==============================================

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  PlusCircle,
  Ticket,
  TicketPercent,
  Users,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";

type EventItem = {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  status: string;

  ticket_standard_total?: number;
  ticket_standard_used?: number;

  ticket_single_total?: number;
  ticket_single_used?: number;

  voucher_standard_total?: number;
  voucher_standard_used?: number;

  voucher_single_total?: number;
  voucher_single_used?: number;
};

export default function OrganizerEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/events/my`,
          { credentials: "include" }
        );
        const data = await res.json();
        setEvents(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Gagal ambil event", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const statusColor = (status: string) => {
    if (status === "ACTIVE") return "bg-green-100 text-green-600";
    if (status === "DRAFT") return "bg-yellow-100 text-yellow-600";
    return "bg-gray-200 text-gray-600";
  };

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Events Management"
        subtitle="Kelola event dari draft hingga selesai"
        icon={<CalendarDays size={16} />}
        gradient
        className="mt-5"
      />

      <GlassCard className="p-5 space-y-6">
        <SectionTitle title="Daftar Event" subtitle="Semua event Anda" />

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">

          {!loading &&
            events.map((ev) => (
              <InteractiveCard
                key={ev.id}
                className="p-6 space-y-4 hover:shadow-xl hover:-translate-y-1 transition"
              >
                {/* TITLE + STATUS */}
                <div className="flex justify-between items-start">
                  <div className="font-semibold text-base">{ev.name}</div>
                  <span
                    className={`text-[10px] px-2 py-1 rounded-full font-semibold ${statusColor(
                      ev.status
                    )}`}
                  >
                    {ev.status}
                  </span>
                </div>

                {/* DATE */}
                <div className="text-xs text-gray-400">
                  {new Date(ev.start_date).toLocaleDateString("id-ID")} –{" "}
                  {new Date(ev.end_date).toLocaleDateString("id-ID")}
                </div>

{/* EVENT BUSINESS STATS */}
<div className="grid grid-cols-2 gap-3 pt-3 text-xs">

  {/* TICKETS */}
  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg px-3 py-2 space-y-1">
    <div className="font-semibold text-blue-600">🎟 Tiket</div>
    <div>Standar: {ev.ticket_standard_total ?? 0} / {ev.ticket_standard_used ?? 0}</div>
    <div>Tunggal: {ev.ticket_single_total ?? 0} / {ev.ticket_single_used ?? 0}</div>
  </div>

  {/* VOUCHERS */}
  <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg px-3 py-2 space-y-1">
    <div className="font-semibold text-emerald-600">🏷 Voucher</div>
    <div>Standar: {ev.voucher_standard_total ?? 0} / {ev.voucher_standard_used ?? 0}</div>
    <div>Tunggal: {ev.voucher_single_total ?? 0} / {ev.voucher_single_used ?? 0}</div>
  </div>

</div>



                {/* ACTION CHIPS */}
                <div className="flex gap-2 pt-2 flex-wrap">
                  <Link href={`/dashboard/organizer/events/${ev.id}/tickets`}>
                    <div className="action-chip">
                      <Ticket size={14} /> Tiket
                    </div>
                  </Link>

                  <Link href={`/dashboard/organizer/events/${ev.id}/vouchers`}>
                    <div className="action-chip">
                      <TicketPercent size={14} /> Voucher
                    </div>
                  </Link>

                  <Link href={`/dashboard/organizer/participants?event=${ev.id}`}>
                    <div className="action-chip">
                      <Users size={14} /> Peserta
                    </div>
                  </Link>
                </div>
              </InteractiveCard>
            ))}

          {/* ADD EVENT CARD */}
          <Link href="/dashboard/organizer/events/create">
            <InteractiveCard className="p-8 border-2 border-dashed border-gray-300 dark:border-gray-700 flex flex-col items-center justify-center text-gray-400 hover:text-turquoise hover:border-turquoise transition cursor-pointer">
              <PlusCircle size={28} />
              <div className="text-sm font-semibold mt-2">Tambah Event Baru</div>
            </InteractiveCard>
          </Link>
        </div>
      </GlassCard>

      {/* STYLE */}
      <style jsx>{`
        .action-chip {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          padding: 6px 10px;
          border-radius: 999px;
          background: rgba(0, 200, 180, 0.1);
          color: #0ea5a4;
          font-weight: 600;
          transition: all 0.2s ease;
        }
        .action-chip:hover {
          background: #0ea5a4;
          color: white;
        }
      `}</style>
    </div>
  );
}
