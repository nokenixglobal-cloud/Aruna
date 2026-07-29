//====================================================================
// D:\aruna\apps\web\app\(public)\(event-detail)\event\[slug]\page.tsx
//====================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  CalendarDays,
  MapPin,
  Users,
  Ticket,
  Store,
  ShoppingBag,
} from "lucide-react";

import SectionTitle from "@/components/ui/common/SectionTitle";
import GlassCard from "@/components/ui/cards/GlassCard";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import SmartImage from "@/components/ui/common/SmartImage";

type EventDetail = {
  id: string;
  name: string;
  description?: string;
  banner_url?: string;
  city?: string;
  location_detail?: string;
  start_date: string;
  end_date: string;
  total_tenants?: number;
};

export default function EventDetailPage() {
  const { slug } = useParams();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [vouchers, setVouchers] = useState<any[]>([]);

  // 🔥 BASE URL TANPA /api (untuk gambar)
  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace("/api", "");

  useEffect(() => {
    if (!slug) return;

    const load = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/events/detail/${slug}`,
          { credentials: "include" }
        );

        // ❌ kalau event tidak ada / server error
        if (!res.ok) {
          setEvent(null);
          return;
        }

        // 🔥 amankan kalau body kosong
        const text = await res.text();
        if (!text) {
          setEvent(null);
          return;
        }

        const json = JSON.parse(text);
        const data = json?.data || json;

        setEvent(data);
      } catch {
        setEvent(null);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [slug]);

  useEffect(() => {
    if (!event?.id) return;

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/sales/vouchers/event/${event.id}`)
      .then(res => res.json())
      .then(json => setVouchers(json.data || []))
      .catch(() => setVouchers([]));
  }, [event?.id]);

  
  if (loading) {
    return <div className="py-20 text-center text-gray-400">Memuat detail event...</div>;
  }

  if (!event) {
    return (
      <div className="py-24 flex flex-col items-center justify-center text-gray-400">
        <CalendarDays size={48} className="mb-4 opacity-40" />
        <p className="text-lg">Belum ada event aktif</p>
      </div>
    );
  }


  return (
    <main className="max-w-[1440px] mx-auto px-6 py-10 space-y-8">

      {/* HERO */}
      <GlassCard className="relative overflow-hidden p-0">
        <div className="h-[340px] md:h-[420px] relative">
          {event.banner_url && (
            <SmartImage
              src={`${API_BASE}${event.banner_url}`}
              alt={event.name}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute bottom-0 p-8 text-white space-y-3">
            <h1 className="text-3xl md:text-4xl font-bold">{event.name}</h1>
            <div className="flex flex-wrap gap-4 text-sm text-white/90">
              <span className="flex items-center gap-1">
                <CalendarDays size={16} />
                {new Date(event.start_date).toLocaleDateString("id-ID")} –{" "}
                {new Date(event.end_date).toLocaleDateString("id-ID")}
              </span>
              {event.city && (
                <span className="flex items-center gap-1">
                  <MapPin size={16} />
                  {event.city}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Users size={16} />
                {event.total_tenants || 0} Tenant
              </span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* QUICK ACTION */}
      <div className="flex flex-wrap gap-4">
        <QuickAction
          label="Lihat Produk Event"
          icon={ShoppingBag}
          onClick={() => (window.location.href = `/event/${slug}/products`)}
        />

        <QuickAction
          label="Beli Kupon Event"
          icon={Ticket}
          onClick={() => {
            if (vouchers.length > 0) {
              window.location.href = `/event/voucher/${vouchers[0].id}`;
            }
          }}
        />

        <QuickAction
          label="Daftar Jadi Tenant"
          icon={Store}
          onClick={() => (window.location.href = `/event/join`)}
        />
      </div>

      {/* DESKRIPSI */}
      <div className="space-y-6">
        <SectionTitle title="Tentang Event" subtitle="Informasi lengkap mengenai event ini" />
        <GlassCard className="p-8 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
          {event.description || "Deskripsi event belum tersedia."}
        </GlassCard>
      </div>

      {/* LOKASI */}
      {event.location_detail && (
        <div className="space-y-6">
          <SectionTitle title="Lokasi Event" subtitle="Detail lokasi penyelenggaraan" />
          <InteractiveCard className="p-7 text-sm text-gray-600 dark:text-gray-300">
            {event.location_detail}
          </InteractiveCard>
        </div>
      )}

    </main>
  );
}
