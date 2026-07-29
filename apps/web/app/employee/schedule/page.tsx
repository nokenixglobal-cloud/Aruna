//=================================================
// SUPER TITAN PREMIUM 2026 — Employee Schedule
//=================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Sun,
  Moon,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";

export default function SchedulePage() {
  const router = useRouter();

  const todayShift = "08:00 - 17:00";

  const upcoming = [
    { day: "Besok", time: "08:00 - 17:00", type: "DAY" },
    { day: "Rabu", time: "13:00 - 21:00", type: "EVENING" },
    { day: "Kamis", time: "08:00 - 17:00", type: "DAY" },
  ];

  return (
    <div className="px-6 pb-24 space-y-8">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Jadwal Shift Saya"
        subtitle="Shift aktif dan mendatang"
        icon={<CalendarDays size={22} />}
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
          title="Shift Hari Ini"
          value={todayShift}
          icon={Clock}
          variant="info"
        />
        <StatCard
          title="Total Shift Minggu Ini"
          value="5 Hari"
          variant="success"
        />
        <StatCard
          title="Total Jam Mingguan"
          value="40 Jam"
          variant="neutral"
        />
      </div>

      {/* ================= HIGHLIGHT TODAY ================= */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            Shift Aktif Hari Ini
          </h3>
          <Clock size={16} className="opacity-60" />
        </div>

        <div className="text-3xl font-bold tracking-tight">
          {todayShift}
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400">
          Pastikan hadir tepat waktu sesuai jadwal.
        </p>
      </GlassCard>

      {/* ================= UPCOMING ================= */}
      <GlassCard className="p-6 space-y-6">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
          Shift Mendatang
        </h3>

        <div className="space-y-4">
          {upcoming.map((item, i) => (
            <div
              key={i}
              className="
                flex items-center justify-between
                p-4 rounded-xl
                bg-white/60 dark:bg-white/5
                border border-slate-200/60 dark:border-white/10
              "
            >
              <div className="flex items-center gap-3">
                {item.type === "DAY" ? (
                  <Sun size={18} className="text-amber-500" />
                ) : (
                  <Moon size={18} className="text-indigo-400" />
                )}
                <div>
                  <p className="font-semibold">{item.day}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {item.time}
                  </p>
                </div>
              </div>

              <span className="text-xs px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800">
                {item.type === "DAY" ? "Shift Siang" : "Shift Sore"}
              </span>
            </div>
          ))}
        </div>
      </GlassCard>

    </div>
  );
}