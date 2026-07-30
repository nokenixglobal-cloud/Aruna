//======================================================================
// apps\web\app\dashboard\(company)\pengaturan\keamanan\audit-log\page.tsx
//=======================================================================

"use client";

import { useState, useMemo } from "react";
import {
  FileSearch,
  Briefcase,
  User,
  Clock,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import StatusPill from "@/components/ui/common/StatusPill";

/* =========================================================
   MOCK DATA — TENANT AUDIT LOG
   (company otomatis dari session)
   ========================================================= */
const AUDIT_LOGS = [
  {
    id: "1",
    timestamp: "2026-01-07 10:14:22",
    unit: "Keuangan",
    user: "Budi Santoso",
    jabatan: "Finance Manager",
    action: "Revisi Anggaran",
    target: "Anggaran Q1 2026",
    severity: "medium",
  },
  {
    id: "2",
    timestamp: "2026-01-07 09:02:11",
    unit: "Sistem",
    user: "Admin Sistem",
    jabatan: "System Administrator",
    action: "Edit Master Data",
    target: "Kategori Akun",
    severity: "high",
  },
  {
    id: "3",
    timestamp: "2026-01-06 16:44:08",
    unit: "Keuangan",
    user: "Asmara Dewi",
    jabatan: "Direktur",
    action: "Approve Anggaran",
    target: "Anggaran Operasional",
    severity: "high",
  },
  // ⬇️ anggap data bisa ratusan / ribuan
];

/* =========================================================
   FILTER OPTIONS (TENANT SCOPE)
   ========================================================= */
const UNIT_OPTIONS = [
  { label: "Semua Unit Usaha", value: "all" },
  { label: "Keuangan", value: "keuangan" },
  { label: "Operasional", value: "operasional" },
  { label: "Sistem", value: "sistem" },
];

const ACTION_OPTIONS = [
  { label: "Semua Aktivitas", value: "all" },
  { label: "Anggaran", value: "budget" },
  { label: "Master Data", value: "master" },
  { label: "Keamanan", value: "security" },
];

const SEVERITY_COLORS: Record<string, "gray" | "amber" | "red"> = {
  low: "gray",
  medium: "amber",
  high: "red",
};

const PAGE_SIZE = 10;

export default function AuditAktivitasTenantPage() {
  const router = useRouter();

  /* ================= FILTER STATE ================= */
  const [unit, setUnit] = useState("all");
  const [actionType, setActionType] = useState("all");
  const [openFilter, setOpenFilter] = useState(true);

  /* ================= PAGINATION STATE ================= */
  const [page, setPage] = useState(1);

  /* ================= FILTERING (READY FOR BACKEND) ================= */
  const filteredLogs = useMemo(() => {
    return AUDIT_LOGS.filter((log) => {
      if (unit !== "all" && log.unit.toLowerCase() !== unit)
        return false;
      return true;
    });
  }, [unit, actionType]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredLogs.length / PAGE_SIZE)
  );

  const pagedLogs = filteredLogs.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  return (
    <div className="w-full px-4 pb-24 space-y-8">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Audit & Aktivitas"
        subtitle="Catatan seluruh aktivitas penting di dalam perusahaan"
        icon={<FileSearch size={18} />}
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
      <GlassCard className="p-0 overflow-hidden">
        <button
          onClick={() => setOpenFilter((v) => !v)}
          className="
            w-full px-6 py-4
            flex items-start gap-3 text-left
            hover:bg-white/40 dark:hover:bg-white/5
            transition
          "
        >
          <div className="pt-1">
            {openFilter ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              Filter Aktivitas
            </h3>
            <p className="text-sm text-gray-500">
              Saring audit berdasarkan unit usaha dan periode
            </p>
          </div>
        </button>

        {openFilter && (
          <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <SelectDropdown
              label="Unit Usaha"
              value={unit}
              options={UNIT_OPTIONS}
              onChange={(v) => {
                setUnit(v as string);
                setPage(1); // reset page saat filter berubah
              }}
            />
            <SelectDropdown
              label="Jenis Aktivitas"
              value={actionType}
              options={ACTION_OPTIONS}
              onChange={(v) => {
                setActionType(v as string);
                setPage(1);
              }}
            />
            <SelectDropdown
              label="Periode"
              value="7"
              options={[
                { label: "Hari Ini", value: "1" },
                { label: "7 Hari Terakhir", value: "7" },
                { label: "30 Hari Terakhir", value: "30" },
              ]}
              onChange={() => {}}
            />
          </div>
        )}
      </GlassCard>

      {/* ================= AUDIT LIST ================= */}
      <GlassCard className="p-0 overflow-hidden">
        <div className="divide-y divide-gray-200 dark:divide-white/10">
          {pagedLogs.map((log) => (
            <div
              key={log.id}
              className="
                grid grid-cols-12 gap-4
                px-6 py-5
                items-center
                hover:bg-white/40 dark:hover:bg-white/5
                transition
              "
            >
              {/* ACTION */}
              <div className="col-span-4">
                <div className="font-medium">
                  {log.action}
                </div>
                <div className="text-xs text-gray-500">
                  {log.target}
                </div>
              </div>

              {/* UNIT */}
              <div className="col-span-2 text-sm flex items-center gap-1">
                <Briefcase size={14} />
                {log.unit}
              </div>

              {/* USER */}
              <div className="col-span-3 text-sm">
                <div className="flex items-center gap-1">
                  <User size={14} />
                  {log.user}
                </div>
                <div className="text-xs text-gray-500">
                  {log.jabatan}
                </div>
              </div>

              {/* SEVERITY */}
              <div className="col-span-1">
                <StatusPill color={SEVERITY_COLORS[log.severity]}>
                  {log.severity.toUpperCase()}
                </StatusPill>
              </div>

              {/* TIME */}
              <div className="col-span-2 text-xs text-gray-500 flex items-center gap-1">
                <Clock size={12} />
                {log.timestamp}
              </div>
            </div>
          ))}

          {pagedLogs.length === 0 && (
            <div className="px-6 py-8 text-sm text-gray-500">
              Tidak ada data audit untuk filter yang dipilih.
            </div>
          )}
        </div>
      </GlassCard>

      {/* ================= PAGINATION ================= */}
      <div className="flex items-center justify-between pt-4">
        <div className="text-sm text-gray-500">
          Halaman {page} dari {totalPages}
        </div>

        <div className="flex gap-2">
          <ActionButton
            variant="outline"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Sebelumnya
          </ActionButton>
          <ActionButton
            variant="outline"
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Berikutnya
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
