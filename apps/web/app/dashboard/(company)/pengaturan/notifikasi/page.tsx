//==========================================================================
// D:\aruna\apps\web\app\dashboard\pengaturan\notifikasi\page.tsx
//==========================================================================

"use client";

import Link from "next/link";
import { Bell, CheckCircle2, ShieldAlert, FileText } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";

export default function NotifikasiOverviewPage() {
  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Notifikasi Sistem"
        subtitle="Pusat kendali notifikasi berdasarkan peristiwa dan domain sistem"
        icon={<Bell size={24} />}
        className="mt-8" 
      />

      <div className="grid grid-cols-3 gap-6">
        <NotificationMenuCard
          title="Approval & Aksi Sensitif"
          desc="Persetujuan, revisi, dan penghapusan data penting"
          icon={<CheckCircle2 size={22} />}
          iconColor="text-emerald-600 dark:text-emerald-400"
          bgColor="bg-emerald-50 dark:bg-emerald-500/10"
          link="/dashboard/pengaturan/notifikasi/approval"
        />

        <NotificationMenuCard
          title="Keamanan & Akses"
          desc="Login baru, akses ditolak, dan aktivitas mencurigakan"
          icon={<ShieldAlert size={22} />}
          iconColor="text-rose-600 dark:text-rose-400"
          bgColor="bg-rose-50 dark:bg-rose-500/10"
          link="/dashboard/pengaturan/notifikasi/security"
        />

        <NotificationMenuCard
          title="Dokumen & Sistem"
          desc="Template dokumen, perubahan, dan pembaruan sistem"
          icon={<FileText size={22} />}
          iconColor="text-sky-600 dark:text-sky-400"
          bgColor="bg-sky-50 dark:bg-sky-500/10"
          link="/dashboard/pengaturan/notifikasi/document"
        />
      </div>
    </div>
  );
}

/* =========================================================
   CARD MENU — ICON BERWARNA (LEVEL 1 STYLE)
   ========================================================= */
function NotificationMenuCard({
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
