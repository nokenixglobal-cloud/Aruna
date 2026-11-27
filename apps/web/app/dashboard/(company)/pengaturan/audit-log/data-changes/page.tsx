//==========================================================================
// apps\web\app\dashboard\(company)\pengaturan\audit-log\data-changes\page.tsx
//==========================================================================

"use client";

import { useRouter } from "next/navigation";

import {
  Shield,
  ArrowLeft,
  ArrowRight,
  Clock,
  User,
  Globe,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

export default function DataChangeLogPage() {
  const router = useRouter();

  return (
    <div className="px-4 pb-24 space-y-8">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Log Perubahan Data"
        subtitle="Riwayat perubahan data penting dan konfigurasi sistem"
        icon={<Shield size={18} />}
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

      {/* ================= FILTER ================= */}
      <GlassCard className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <SearchInput placeholder="Cari modul, data, atau pengguna..." />

        <SearchableSelect
          label="Jenis Perubahan"
          options={[
            { label: "Create", value: "create" },
            { label: "Update", value: "update" },
            { label: "Delete", value: "delete" },
          ]}
          value={[]}
          onChange={() => {}}
        />

        <SearchableSelect
          label="Modul"
          options={[
            { label: "Keuangan", value: "finance" },
            { label: "HR & Payroll", value: "hr" },
            { label: "Pengaturan", value: "settings" },
          ]}
          value={[]}
          onChange={() => {}}
        />
      </GlassCard>

      {/* ================= TABLE ================= */}
      <GlassCard className="p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-black/5 dark:bg-white/5">
            <tr>
              <th className="px-4 py-3 text-left">Modul</th>
              <th className="px-4 py-3 text-left">Data</th>
              <th className="px-4 py-3 text-left">Perubahan</th>
              <th className="px-4 py-3 text-left">Pengguna</th>
              <th className="px-4 py-3 text-left">Waktu</th>
              <th className="px-4 py-3 text-left">IP</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>

          <tbody>
            <Row
              module="Keuangan"
              data="Invoice #INV-2026-0012"
              change="Update Total"
              user="Finance Manager"
              time="2026-01-07 16:12"
              ip="192.168.1.12"
              status="warning"
            />

            <Row
              module="Pengaturan"
              data="Pembatasan Akses"
              change="Update Policy"
              user="Admin Sistem"
              time="2026-01-07 14:02"
              ip="103.23.45.9"
              status="danger"
            />

            <Row
              module="HR & Payroll"
              data="Data Karyawan"
              change="Create"
              user="HR Admin"
              time="2026-01-07 10:45"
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
function Row({
  module,
  data,
  change,
  user,
  time,
  ip,
  status,
}: {
  module: string;
  data: string;
  change: string;
  user: string;
  time: string;
  ip: string;
  status: "success" | "warning" | "danger";
}) {
  return (
    <tr className="border-t border-black/5 dark:border-white/10">
      <td className="px-4 py-3">{module}</td>
      <td className="px-4 py-3 font-medium">{data}</td>
      <td className="px-4 py-3 flex items-center gap-2">
        <ArrowRight size={14} />
        {change}
      </td>
      <td className="px-4 py-3 flex items-center gap-2">
        <User size={14} />
        {user}
      </td>
      <td className="px-4 py-3 flex items-center gap-2">
        <Clock size={14} />
        {time}
      </td>
      <td className="px-4 py-3 flex items-center gap-2">
        <Globe size={14} />
        {ip}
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
              ? "Sensitif"
              : status === "warning"
              ? "Perlu Review"
              : "Normal"
          }
        />
      </td>
    </tr>
  );
}
