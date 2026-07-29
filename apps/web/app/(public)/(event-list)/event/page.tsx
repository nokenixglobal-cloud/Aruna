//===========================================================
// D:\aruna\apps\web\app\(public)\(event-list)\event\page.tsx
//===========================================================

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, Users } from "lucide-react";
import SectionTitle from "@/components/ui/common/SectionTitle";
import SmartImage from "@/components/ui/common/SmartImage";
import QuickAction from "@/components/ui/buttons/QuickAction";
import { useRouter } from "next/navigation";

type EventItem = {
  id: string;
  name: string;
  slug: string;
  banner_url?: string;
  city?: string;
  start_date: string;
  end_date: string;
  total_tenants?: number;
};

export default function EventMarketplacePage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace("/api", "");

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/events/public`)
      .then((res) => res.json())
      .then((json) => {
        const raw = Array.isArray(json) ? json : json?.data || [];
        setEvents(raw);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="max-w-[1440px] mx-auto px-6 py-10 space-y-10">

      <SectionTitle
        title="Event Aktif"
        subtitle="Pilih event yang ingin Anda ikuti"
      />

      {loading ? (
        <div className="text-center py-20 text-slate-400">Memuat event...</div>
      ) : events.length === 0 ? (
        <div className="text-center py-20 text-slate-400">Belum ada event aktif</div>
      ) : (

        // 🔥 TAMBAHAN ID UNTUK SCROLL TARGET
        <div id="event-list" className="grid sm:grid-cols-2 xl:grid-cols-3 gap-10">

          {events.map((ev) => (
            <div
              key={ev.id}
              className="
                group relative overflow-hidden
                rounded-3xl
                backdrop-blur-xl bg-white/60 dark:bg-white/5
                border border-gray-200/60 dark:border-white/10
                shadow-xl
                transition-all duration-300 ease-out
                hover:-translate-y-1 hover:shadow-2xl
              "
            >
              <Link href={`/event/${ev.slug}`}>
                <div className="relative w-full aspect-[16/9] overflow-hidden rounded-t-3xl">
                  {ev.banner_url ? (
                  <SmartImage
                    src={`${API_BASE}${ev.banner_url}`}
                    alt={ev.name}
                    className="w-full h-full object-contain bg-black/5 transition-transform duration-500 group-hover:scale-105"
                  />

                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                      No Banner
                    </div>
                  )}
                </div>
              </Link>

              <div className="p-6 space-y-4">
                <h2 className="font-semibold text-lg line-clamp-1">{ev.name}</h2>

                <div className="space-y-1 text-xs text-gray-500">
                  <div className="flex items-center gap-2">
                    <CalendarDays size={14} />
                    {new Date(ev.start_date).toLocaleDateString("id-ID")} –{" "}
                    {new Date(ev.end_date).toLocaleDateString("id-ID")}
                  </div>

                  {ev.city && (
                    <div className="flex items-center gap-2">
                      <MapPin size={14} /> {ev.city}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Users size={14} /> {ev.total_tenants || 0} Tenant
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <QuickAction label="Detail Event" href={`/event/${ev.slug}`} />
                  <QuickAction
                    label="Ikut Sebagai Tenant"
                    variant="primary"
                    onClick={() => router.push(`/event/join?event=${ev.slug}`)}
                  />
                </div>
              </div>
            </div>
          ))}

        </div>
      )}
    </main>
  );
}
