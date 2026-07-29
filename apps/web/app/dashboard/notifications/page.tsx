//=======================================================
// D:\aruna\apps\web\app\dashboard\notifications\page.tsx
//=======================================================

"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";

type Notif = {
  id: string;
  title: string;
  message: string;
  type: string;
  url?: string;
  is_read: boolean;
  created_at: string;
};

export default function DashboardNotificationsPage() {
  const [data, setData] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotif = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/notifications`, {
      credentials: "include",
    });
    const d = await res.json();
    setData(d || []);
    setLoading(false);
  };

  const markRead = async (id: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/notifications/read/${id}`, {
      method: "PUT",
      credentials: "include",
    });
    fetchNotif();
  };

  useEffect(() => {
    fetchNotif();
  }, []);

  if (loading)
    return <EmptyState title="Memuat Notifikasi" description="Menyiapkan pemberitahuan..." />;

  if (!data.length)
    return <EmptyState title="Belum Ada Notifikasi Bisnis" description="Approval, order & aktivitas usaha muncul di sini" />;

  return (
    <div className="space-y-8">
      <PageHeader title="Notifikasi Bisnis" subtitle="Aktivitas usaha & sistem dashboard" />

      <GlassCard className="p-6 space-y-4">
        {data.map((n) => (
          <div
            key={n.id}
            onClick={() => {
              markRead(n.id);
              if (n.url) window.location.href = n.url;
            }}
            className={`p-4 rounded-xl border cursor-pointer transition
              ${n.is_read
                ? "bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800"
                : "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800"}
            `}
          >
            <div className="flex justify-between">
              <h4 className="font-semibold text-sm">{n.title}</h4>
              <span className="text-xs opacity-60">
                {new Date(n.created_at).toLocaleString()}
              </span>
            </div>
            <p className="text-sm mt-1 text-neutral-600 dark:text-neutral-300">
              {n.message}
            </p>
          </div>
        ))}
      </GlassCard>
    </div>
  );
}
