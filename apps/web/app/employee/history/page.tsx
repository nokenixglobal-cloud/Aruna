//================================================
// SUPER TITAN PREMIUM 2026 — Employee History
//================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";

type HistoryItem = {
  id: string;
  title: string;
  date: string;
  status: "SUCCESS" | "PENDING" | "FAILED";
};

export default function HistoryPage() {
  const router = useRouter();

  // Dummy data (siap diganti API)
  const history: HistoryItem[] = [
    {
      id: "1",
      title: "Check In",
      date: "12 Feb 2026 - 08:02",
      status: "SUCCESS",
    },
    {
      id: "2",
      title: "Pengajuan Lembur",
      date: "11 Feb 2026",
      status: "PENDING",
    },
    {
      id: "3",
      title: "Cuti Tahunan",
      date: "10 Feb 2026",
      status: "FAILED",
    },
  ];

  const total = history.length;
  const success = history.filter((h) => h.status === "SUCCESS").length;
  const pending = history.filter((h) => h.status === "PENDING").length;

  return (
    <div className="px-6 pb-24 space-y-8">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Riwayat Aktivitas"
        subtitle="Absensi, lembur, dan cuti"
        icon={<ClipboardList size={22} />}
        gradient
        className="mt-4"
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Aktivitas"
          value={total}
          variant="info"
        />
        <StatCard
          title="Berhasil"
          value={success}
          variant="success"
        />
        <StatCard
          title="Menunggu"
          value={pending}
          variant="warning"
        />
      </div>

      {/* ================= TIMELINE ================= */}
      <GlassCard className="p-6 space-y-6">

        {history.length === 0 && (
          <div className="text-center py-16 text-sm text-gray-500">
            Belum ada data riwayat.
          </div>
        )}

        {history.map((item) => (
          <div
            key={item.id}
            className="relative pl-8 pb-8 border-l border-slate-200 dark:border-white/10"
          >
            {/* Timeline Dot */}
            <div
              className={`
                absolute left-[-6px] top-1 w-3 h-3 rounded-full
                ${
                  item.status === "SUCCESS"
                    ? "bg-emerald-500"
                    : item.status === "PENDING"
                    ? "bg-amber-500"
                    : "bg-rose-500"
                }
              `}
            />

            <div className="space-y-1">
              <p className="font-semibold">{item.title}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {item.date}
              </p>

              <span
                className={`inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full mt-2
                ${
                  item.status === "SUCCESS"
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                    : item.status === "PENDING"
                    ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                    : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400"
                }`}
              >
                {item.status === "SUCCESS" && <CheckCircle2 size={12} />}
                {item.status === "PENDING" && <Clock size={12} />}
                {item.status === "FAILED" && <XCircle size={12} />}
                {item.status}
              </span>
            </div>
          </div>
        ))}

      </GlassCard>

    </div>
  );
}