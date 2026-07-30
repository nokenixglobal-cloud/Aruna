//==========================================================================
// apps\web\app\dashboard\(company)\pengaturan\audit-log\user-activity\page.tsx
//==========================================================================

"use client";

import {
  User,
  Clock,
  Globe,
  ArrowLeft,
  FileText,
} from "lucide-react";

import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import SearchInput from "@/components/ui/forms/SearchInput";

export default function UserActivityLogPage() {
  const router = useRouter();

  return (
    <div className="px-4 pb-24 space-y-8">
      <PageHeader
        title="Log Aktivitas Pengguna"
        subtitle="Riwayat seluruh aksi pengguna di dalam sistem"
        icon={<User size={18} />}
        gradient
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }        
      />

      {/* FILTER */}
      <GlassCard className="p-5 flex flex-col md:flex-row gap-4">
        <SearchInput placeholder="Cari pengguna atau aktivitas..." />
      </GlassCard>

      {/* TABLE */}
      <GlassCard className="p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-black/5 dark:bg-white/5">
            <tr>
              <th className="px-4 py-3 text-left">Pengguna</th>
              <th className="px-4 py-3 text-left">Aktivitas</th>
              <th className="px-4 py-3 text-left">Waktu</th>
              <th className="px-4 py-3 text-left">IP</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            <LogRow
              user="Admin Sistem"
              activity="Menghapus data transaksi"
              time="2026-01-07 14:32"
              ip="103.23.45.12"
              status="danger"
            />
            <LogRow
              user="Finance Manager"
              activity="Menyetujui invoice"
              time="2026-01-07 11:18"
              ip="192.168.1.12"
              status="warning"
            />
            <LogRow
              user="Direktur"
              activity="Login sistem"
              time="2026-01-07 09:01"
              ip="36.88.21.7"
              status="success"
            />
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}

/* =========================================================
   ROW
   ========================================================= */
function LogRow({
  user,
  activity,
  time,
  ip,
  status,
}: {
  user: string;
  activity: string;
  time: string;
  ip: string;
  status: "success" | "warning" | "danger";
}) {
  return (
    <tr className="border-t border-black/5 dark:border-white/10">
      <td className="px-4 py-3 flex items-center gap-2">
        <User size={14} /> {user}
      </td>
      <td className="px-4 py-3 flex items-center gap-2">
        <FileText size={14} /> {activity}
      </td>
      <td className="px-4 py-3 flex items-center gap-2">
        <Clock size={14} /> {time}
      </td>
      <td className="px-4 py-3 flex items-center gap-2">
        <Globe size={14} /> {ip}
      </td>
      <td className="px-4 py-3">
        <StatusPill
          color={
            status === "danger"
              ? "red"
              : status === "warning"
              ? "amber"
              : "emerald"
          }
          label={
            status === "danger"
              ? "Aksi Sensitif"
              : status === "warning"
              ? "Perlu Perhatian"
              : "Normal"
          }
        />
      </td>
    </tr>
  );
}
