//============================================
// D:\aruna\apps\web\app\admin\events\page.tsx
//============================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminGuard from "../adminGuard";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import CartTable from "@/components/ui/tables/CartTable";
import QuickAction from "@/components/ui/buttons/QuickAction";

export default function AdminEventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [organizers, setOrganizers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  // ===============================
  // LOAD DATA (EVENT + ORGANIZER)
  // ===============================
  const loadData = async () => {
    try {
      const [eventsRes, orgRes] = await Promise.all([
        fetch(`${API}/system/admin/events`, {
          credentials: "include",
          cache: "no-store",
        }),
        fetch(`${API}/system/admin/organizers`, {
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      const eventsJson = await eventsRes.json();
      const orgJson = await orgRes.json();

      setEvents(Array.isArray(eventsJson) ? eventsJson : []);
      setOrganizers(Array.isArray(orgJson) ? orgJson : []);
    } catch (err) {
      console.error("Load data error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ===============================
  // COLUMNS
  // ===============================
  const eventColumns = [
    { key: "no", label: "No", width: "50px" },
    { key: "organizer", label: "Organizer" },
    { key: "event", label: "Nama Event" },
    { key: "start", label: "Mulai" },
    { key: "end", label: "Berakhir" },
    { key: "status", label: "Status" },
    { key: "aksi", label: "Aksi", width: "120px" },
  ];

  const organizerColumns = [
    { key: "no", label: "No", width: "50px" },
    { key: "nama", label: "Nama Organizer" },
    { key: "email", label: "Email" },
    { key: "approved", label: "Disetujui" },
  ];

  return (
    <AdminGuard>
      <div className="space-y-6">

        <PageHeader
          title="📅 Event Management"
          subtitle="Kelola organizer & event dalam satu dashboard"
        />

        {/* ================= ORGANIZER LIST ================= */}
        <GlassCard className="p-6 space-y-4">
          <h2 className="text-lg font-semibold text-teal-700 dark:text-teal-300">
            👤 Event Organizers
          </h2>

          {loading ? (
            <p>Memuat organizer...</p>
          ) : organizers.length === 0 ? (
            <p className="text-gray-500">Belum ada organizer disetujui</p>
          ) : (
            <CartTable
              columns={organizerColumns}
              data={organizers.map((o: any, i: number) => ({
                no: i + 1,
                nama: o.nama,
                email: o.email,
                approved: o.approved_at
                  ? new Date(o.approved_at).toLocaleDateString("id-ID")
                  : "-",
              }))}
            />
          )}
        </GlassCard>

        {/* ================= EVENT LIST ================= */}
        <GlassCard className="p-6 space-y-4">
          <h2 className="text-lg font-semibold text-teal-700 dark:text-teal-300">
            🎫 Events
          </h2>

          {loading ? (
            <p>Memuat event...</p>
          ) : events.length === 0 ? (
            <p className="text-gray-500">Belum ada event dibuat</p>
          ) : (
            <CartTable
              columns={eventColumns}
              data={events.map((e: any, i: number) => ({
                no: i + 1,
                organizer: (
                  <span className="font-semibold text-teal-700 dark:text-teal-300">
                    {e.organizer_name}
                  </span>
                ),
                event: e.event_name,
                start: new Date(e.start_date).toLocaleDateString("id-ID"),
                end: new Date(e.end_date).toLocaleDateString("id-ID"),
                status: (
                  <span
                    className={`
                      px-3 py-1 rounded-lg text-sm
                      ${
                        e.status === "active"
                          ? "bg-green-500/15 text-green-700 dark:text-green-300"
                          : e.status === "finished"
                          ? "bg-gray-400/15 text-gray-700 dark:text-gray-300"
                          : "bg-yellow-500/15 text-yellow-700 dark:text-yellow-300"
                      }
                    `}
                  >
                    {e.status}
                  </span>
                ),
                aksi: (
                  <QuickAction
                    label="Detail"
                    onClick={() => router.push(`/admin/events/${e.id}`)}
                  />
                ),
              }))}
            />
          )}
        </GlassCard>

      </div>
    </AdminGuard>
  );
}
