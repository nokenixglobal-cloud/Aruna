//======================================================================
// ARUNA TITAN
// D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\anggota\page.tsx
//======================================================================

"use client";

import { useRouter } from "next/navigation";
import {
  Users,
  UserCheck,
  UserX,
  UserPlus,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function FinanceAnggotaPage() {
  const router = useRouter();

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Anggota"
        subtitle="Manajemen anggota koperasi"
        icon={<Users size={16} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            label="Tambah Anggota"
            icon={<UserPlus size={14} />}
            onClick={() =>
              router.push("/dashboard/bidang-usaha/finance/anggota/tambah")
            }
          />
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          icon={Users}
          label="Total Anggota"
          value="1.248"
          accent="indigo"
        />
        <SummaryCard
          icon={UserCheck}
          label="Aktif"
          value="1.032"
          accent="emerald"
        />
        <SummaryCard
          icon={UserX}
          label="Pasif"
          value="216"
          accent="red"
        />
        <SummaryCard
          icon={UserPlus}
          label="Baru Bulan Ini"
          value="38"
          accent="cyan"
        />
      </div>

      {/* ================= LIST ================= */}
      <GlassCard>
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between mb-4">
          <SearchInput
            placeholder="Cari anggota..."
            className="md:max-w-sm"
          />
        </div>

        {/* TABLE / LIST PLACEHOLDER */}
        <div className="text-sm text-gray-500 dark:text-gray-400 text-center py-16">
          Data anggota akan ditampilkan di sini
        </div>
      </GlassCard>

    </div>
  );
}
