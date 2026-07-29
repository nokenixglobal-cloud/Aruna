//==========================================================================
// D:\aruna\apps\web\app\dashboard\pengaturan\audit-log\security\page.tsx
//==========================================================================

"use client";

import {
  ShieldAlert,
  Clock,
  Globe,
  ArrowLeft,
  Smartphone,
} from "lucide-react";

import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";

export default function SecurityLogPage() {
  const router = useRouter();
  
  return (
    <div className="px-4 pb-24 space-y-8">
      <PageHeader
        title="Log Keamanan & Akses"
        subtitle="Login, akses ditolak, dan aktivitas mencurigakan"
        icon={<ShieldAlert size={18} />}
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

      <GlassCard className="p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-black/5 dark:bg-white/5">
            <tr>
              <th className="px-4 py-3 text-left">Peristiwa</th>
              <th className="px-4 py-3 text-left">Waktu</th>
              <th className="px-4 py-3 text-left">IP</th>
              <th className="px-4 py-3 text-left">Perangkat</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            <SecurityRow
              event="Login Gagal"
              time="2026-01-07 15:02"
              ip="36.88.21.7"
              device="Mobile"
              status="danger"
            />
            <SecurityRow
              event="Login Berhasil"
              time="2026-01-07 09:00"
              ip="192.168.1.10"
              device="Desktop"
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
function SecurityRow({
  event,
  time,
  ip,
  device,
  status,
}: {
  event: string;
  time: string;
  ip: string;
  device: string;
  status: "success" | "danger";
}) {
  return (
    <tr className="border-t border-black/5 dark:border-white/10">
      <td className="px-4 py-3 flex items-center gap-2">
        <ShieldAlert size={14} /> {event}
      </td>
      <td className="px-4 py-3 flex items-center gap-2">
        <Clock size={14} /> {time}
      </td>
      <td className="px-4 py-3 flex items-center gap-2">
        <Globe size={14} /> {ip}
      </td>
      <td className="px-4 py-3 flex items-center gap-2">
        <Smartphone size={14} /> {device}
      </td>
      <td className="px-4 py-3">
        <StatusPill
          color={status === "danger" ? "red" : "emerald"}
        >
          {status === "danger" ? "Mencurigakan" : "Normal"}
        </StatusPill>
      </td>
    </tr>
  );
}
