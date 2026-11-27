//=============================================
// apps\web\app\(public)\notifications\page.tsx
//=============================================

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Bell, BellRing, Check, CheckCheck, ChevronRight, Clock3, CreditCard,
  MessageCircle, Megaphone, RefreshCw, Search, ShieldCheck, Sparkles,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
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

type NotificationFilter = "all" | "unread" | "read";

const API = "/api/notifications";
const categoryLabels: Record<string, string> = {
  transaksi: "Transaksi",
  chat: "Pesan & Chat",
  promo: "Promo & Informasi",
  system: "Sistem & Keamanan",
};

function getCategoryIcon(type: string) {
  switch (type.toLowerCase()) {
    case "transaksi": return CreditCard;
    case "chat": return MessageCircle;
    case "promo": return Megaphone;
    case "system": return ShieldCheck;
    default: return Bell;
  }
}

function formatNotificationDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Waktu tidak tersedia";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function NotificationCenter() {
  const router = useRouter();
  const [data, setData] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [search, setSearch] = useState("");

  const fetchNotif = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const res = await fetch(API, { credentials: "include", cache: "no-store" });
      const result = await res.json().catch(() => null);
      if (!res.ok) throw new Error(result?.message || "Gagal mengambil notifikasi.");
      setData(Array.isArray(result) ? result : []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal mengambil notifikasi.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const markRead = useCallback(async (id: string) => {
    const response = await fetch(`${API}/read/${encodeURIComponent(id)}`, { method: "PUT", credentials: "include" });
    if (!response.ok) throw new Error("Status notifikasi gagal diperbarui.");
    setData((current) => current.map((item) => item.id === id ? { ...item, is_read: true } : item));
    window.dispatchEvent(new Event("notifications:updated"));
  }, []);

  const markAllRead = useCallback(async () => {
    const ids = data.filter((item) => !item.is_read).map((item) => item.id);
    if (!ids.length) return;
    setMarkingAll(true);
    setError("");
    try {
      const response = await fetch(`${API}/read-many`, {
        method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.message || "Notifikasi gagal ditandai telah dibaca.");
      setData((current) => current.map((item) => ({ ...item, is_read: true })));
      window.dispatchEvent(new Event("notifications:updated"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Notifikasi gagal ditandai telah dibaca.");
    } finally { setMarkingAll(false); }
  }, [data]);

  useEffect(() => { void fetchNotif(); }, [fetchNotif]);

  const unreadCount = useMemo(() => data.filter((item) => !item.is_read).length, [data]);
  const readCount = data.length - unreadCount;
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return data.filter((item) => {
      if (filter === "unread" && item.is_read) return false;
      if (filter === "read" && !item.is_read) return false;
      if (!query) return true;
      return `${item.title} ${item.message} ${categoryLabels[item.type?.toLowerCase()] ?? item.type}`.toLocaleLowerCase("id-ID").includes(query);
    });
  }, [data, filter, search]);

  const openNotification = async (notification: Notif) => {
    if (!notification.is_read) {
      try { await markRead(notification.id); } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Status notifikasi gagal diperbarui.");
      }
    }
    if (notification.url) {
      if (/^https?:\/\//i.test(notification.url)) window.location.assign(notification.url);
      else router.push(notification.url);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1536px] space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader title="Notifikasi" subtitle="Pusat aktivitas dan pemberitahuan akun Anda." icon={<BellRing size={20} />} badge={unreadCount ? `${unreadCount} belum dibaca` : "Semua terbaca"} gradient actions={<QuickAction label="Kembali" icon={ArrowLeft} onClick={() => router.back()} variant="secondary" size="sm" />} />

      <section aria-label="Ringkasan notifikasi" className="grid gap-3 sm:grid-cols-3">
        <SummaryCard icon={<Bell size={19} />} title="Semua Notifikasi" value={loading ? "…" : data.length} description="Seluruh aktivitas akun" tone="info" variant="glass" />
        <SummaryCard icon={<BellRing size={19} />} title="Belum Dibaca" value={loading ? "…" : unreadCount} description="Pemberitahuan yang perlu Anda lihat" tone={unreadCount ? "warning" : "success"} variant="glass" />
        <SummaryCard icon={<CheckCheck size={19} />} title="Sudah Dibaca" value={loading ? "…" : readCount} description="Aktivitas yang sudah Anda tinjau" tone="success" variant="glass" />
      </section>

      {error && <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"><span>{error}</span><button type="button" onClick={() => void fetchNotif(true)} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold hover:bg-rose-500/10"><RefreshCw size={13} /> Coba lagi</button></div>}

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter notifikasi">
            {(["all", "unread", "read"] as const).map((item) => {
              const active = filter === item;
              const label = item === "all" ? "Semua" : item === "unread" ? "Belum dibaca" : "Sudah dibaca";
              const count = item === "all" ? data.length : item === "unread" ? unreadCount : readCount;
              return <button key={item} type="button" onClick={() => setFilter(item)} aria-pressed={active} className={`inline-flex min-h-9 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${active ? "border-[var(--primary)]/30 bg-[var(--brand-primary-soft)] text-[var(--primary)]" : "border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)] hover:border-[var(--primary)]/25 hover:text-[var(--primary)]"}`}>
                {label}<span className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? "bg-[var(--card)]/70" : "bg-[var(--surface-soft)]"}`}>{count}</span>
              </button>;
            })}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="relative block w-full sm:w-64"><Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-soft)]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari notifikasi" className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--card)] pl-9 pr-3 text-sm text-[var(--fg)] outline-none placeholder:text-[var(--text-soft)] focus:border-[var(--primary)]/40" /></label>
            <button type="button" disabled={!unreadCount || markingAll} onClick={() => void markAllRead()} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 text-xs font-bold text-[var(--fg)] transition hover:border-[var(--primary)]/30 hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-50">
              {markingAll ? <RefreshCw size={14} className="animate-spin" /> : <CheckCheck size={14} />}{markingAll ? "Memperbarui…" : "Baca semua"}
            </button>
            <button type="button" disabled={refreshing || loading} onClick={() => void fetchNotif(true)} aria-label="Muat ulang notifikasi" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)] transition hover:border-[var(--primary)]/30 hover:text-[var(--primary)] disabled:opacity-50"><RefreshCw size={14} className={refreshing ? "animate-spin" : ""} /></button>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-[var(--border-soft)] pt-3 text-[11px] text-[var(--text-soft)]"><span className="inline-flex items-center gap-1.5"><Sparkles size={13} className="text-[var(--primary)]" /> Aktivitas terbaru</span><span>{loading ? "Memuat…" : `${filtered.length} pemberitahuan`}</span></div>
      </GlassCard>

      <GlassCard className="overflow-hidden p-0">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-soft)] px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Bell size={15} /></span><div><h2 className="text-sm font-bold text-[var(--fg)]">Aktivitas & Pemberitahuan</h2><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Pemberitahuan akun Anda tersimpan di sini.</p></div></div>
          {unreadCount > 0 && <span className="rounded-full bg-[var(--primary)]/10 px-2.5 py-1 text-[10px] font-extrabold text-[var(--primary)]">{unreadCount > 99 ? "99+" : unreadCount} baru</span>}
        </div>

        {loading ? <div className="space-y-3 p-4 sm:p-5" aria-label="Memuat notifikasi">{[1, 2, 3].map((item) => <div key={item} className="h-24 animate-pulse rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]" />)}</div> : filtered.length === 0 ? <div className="px-4 py-10 sm:px-6"><EmptyState title={data.length ? "Tidak ada notifikasi yang cocok" : "Belum ada notifikasi"} description={data.length ? "Coba ubah filter atau kata kunci pencarian." : "Aktivitas akun dan pesanan akan muncul di sini."} icon={<BellRing size={24} />} /></div> : <div className="divide-y divide-[var(--border-soft)]">
          {filtered.map((notification) => {
            const unread = !notification.is_read;
            const CategoryIcon = getCategoryIcon(notification.type ?? "");
            return <button key={notification.id} type="button" onClick={() => void openNotification(notification)} className={`group relative flex w-full items-start gap-3.5 px-4 py-4 text-left transition-colors hover:bg-[var(--surface-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)] sm:px-5 ${unread ? "bg-[var(--brand-primary-soft)]/35" : "bg-transparent"}`}>
              {unread && <span className="absolute bottom-3 left-0 top-3 w-0.5 rounded-r-full bg-[var(--primary)]" />}
              <span className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${unread ? "border-[var(--primary)]/20 bg-[var(--primary)] text-white shadow-sm" : "border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)] group-hover:text-[var(--primary)]"}`}><CategoryIcon size={16} />{unread && <i className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[var(--card)] bg-rose-500" />}</span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4"><span className="flex min-w-0 flex-wrap items-center gap-2"><span className={`min-w-0 text-sm leading-5 text-[var(--fg)] ${unread ? "font-extrabold" : "font-semibold"}`}>{notification.title}</span><span className="inline-flex w-fit rounded-full border border-[var(--border-soft)] bg-[var(--card)] px-2 py-0.5 text-[9px] font-bold text-[var(--text-soft)]">{categoryLabels[notification.type?.toLowerCase()] ?? notification.type}</span></span><span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-[var(--text-soft)]"><Clock3 size={12} />{formatNotificationDate(notification.created_at)}</span></span>
                <span className="mt-1.5 block text-xs leading-5 text-[var(--text-soft)]">{notification.message}</span>
                {notification.url && <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-[var(--primary)]">Buka pemberitahuan <ChevronRight size={13} className="transition-transform group-hover:translate-x-0.5" /></span>}
              </span>
              {unread ? <span className="mt-1 hidden shrink-0 rounded-full bg-[var(--primary)]/10 px-2 py-1 text-[9px] font-bold text-[var(--primary)] sm:inline-flex">Baru</span> : <Check size={15} className="mt-1 shrink-0 text-emerald-600" />}
            </button>;
          })}
        </div>}
      </GlassCard>
    </div>
  );
}
