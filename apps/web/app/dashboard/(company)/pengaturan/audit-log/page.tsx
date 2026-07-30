//==============================================================
// apps\web\app\dashboard\(company)\pengaturan\audit-log\page.tsx
//==============================================================

"use client";

import Link from "next/link";
import {
  FileSearch,
  User,
  ShieldAlert,
  Database,
  Settings,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";

export default function AuditLogOverviewPage() {
  return (
    <div className="px-2 pb-24 space-y-6">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Audit & Log Aktivitas"
        subtitle="Monitoring, penelusuran, dan kepatuhan aktivitas sistem"
        icon={<FileSearch size={24} />}
        className="mt-8" 
      />

      {/* ================= CARD  ================= */}
<div className="grid grid-cols-3 gap-6">

  <Link href="/dashboard/pengaturan/audit-log/user-activity">
    <InteractiveCard>
      <div className="flex items-center gap-4 mb-2">
        <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
          <User size={22} />
        </div>
        <h2 className="text-lg font-semibold">Log Aktivitas Pengguna</h2>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Semua aksi pengguna di dalam sistem
      </p>
    </InteractiveCard>
  </Link>

  <Link href="/dashboard/pengaturan/audit-log/security">
    <InteractiveCard>
      <div className="flex items-center gap-4 mb-2">
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400">
          <ShieldAlert size={22} />
        </div>
        <h2 className="text-lg font-semibold">Log Keamanan & Akses</h2>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Login, akses ditolak, dan aktivitas mencurigakan
      </p>
    </InteractiveCard>
  </Link>

  <Link href="/dashboard/pengaturan/audit-log/data-changes">
    <InteractiveCard>
      <div className="flex items-center gap-4 mb-2">
        <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400">
          <Database size={22} />
        </div>
        <h2 className="text-lg font-semibold">Log Perubahan Data</h2>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Riwayat perubahan data penting dan sistem
      </p>
    </InteractiveCard>
  </Link>

  <Link href="/dashboard/pengaturan/audit-log/policy">
    <InteractiveCard>
      <div className="flex items-center gap-4 mb-2">
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <Settings size={22} />
        </div>
        <h2 className="text-lg font-semibold">Kebijakan & Retensi Audit</h2>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Atur pembatasan, retensi, dan aturan audit
      </p>
    </InteractiveCard>
  </Link>

</div>
    </div>
  );
}

/* =========================================================
   COMPONENTS
   ========================================================= */

function SummaryCard({
  title,
  value,
  color = "emerald",
}: {
  title: string;
  value: string;
  color?: "emerald" | "amber" | "red";
}) {
  return (
    <GlassCard className="p-5">
      <div className="text-sm text-gray-500 mb-1">{title}</div>
      <div className="flex items-center gap-2">
        <div className="text-xl font-semibold">{value}</div>
        <StatusPill color={color}>Aktif</StatusPill>
      </div>
    </GlassCard>
  );
}

function AuditMenuCard({
  title,
  desc,
  icon,
  iconColor,
  bgColor,
  link,
}: {
  title: string;
  desc: string;
  icon: React.ReactNode;
  iconColor: string;
  bgColor: string;
  link: string;
}) {
  return (
    <Link href={link}>
      <GlassCard className="p-6 hover:shadow-2xl transition cursor-pointer">
        <div className="flex items-center gap-4 mb-2">
          <div
            className={`
              p-3 rounded-xl
              ${bgColor}
              ${iconColor}
            `}
          >
            {icon}
          </div>
          <h2 className="text-lg font-semibold">{title}</h2>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          {desc}
        </p>
      </GlassCard>
    </Link>
  );
}
