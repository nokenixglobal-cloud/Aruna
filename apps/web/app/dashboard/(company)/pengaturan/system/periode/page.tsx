//===================================================================
// apps\web\app\dashboard\(company)\pengaturan\system\periode\page.tsx
//===================================================================

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import axios from "@/lib/axios";
import {
  CalendarRange,
  Lock,
  Unlock,
  X,
  Sparkles,
  Clock,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";

/* ================= TYPES ================= */
type AccountingPeriod = {
  id: string;
  year: number;
  month: number;
  label?: string;
  status: "open" | "closed";
  note?: string | null;
};

/* ================= STATUS UI HELPER ================= */
function getUiStatus(
  p: AccountingPeriod,
  active?: AccountingPeriod
) {
  if (p.status === "open") {
    return {
      label: "Aktif",
      pill: "emerald" as const,
      icon: <Clock size={14} />,
      type: "active" as const,
    };
  }

  if (
    active &&
    (p.year < active.year ||
      (p.year === active.year && p.month < active.month))
  ) {
    return {
      label: "Ditutup",
      pill: "rose" as const,
      icon: <Lock size={14} />,
      type: "past" as const,
    };
  }

  return {
    label: "Akan Datang",
    pill: "amber" as const,
    icon: <Unlock size={14} />,
    type: "future" as const,
  };
}

/* ================= PAGE ================= */
export default function PeriodeAkuntansiPage() {
  const [periods, setPeriods] = useState<AccountingPeriod[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPeriods();
  }, []);

  async function loadPeriods() {
    try {
      const res = await axios.get("/pengaturan/periode");
      const raw = Array.isArray(res.data)
        ? res.data
        : res.data.data ?? [];

      const normalized: AccountingPeriod[] = raw.map((p: AccountingPeriod) => ({
        ...p,
        label:
          p.label ??
          `${new Date(p.year, p.month - 1).toLocaleString("id-ID", {
            month: "long",
          })} ${p.year}`,
      }));

      setPeriods(normalized);
    } catch {
      setPeriods([]);
    }
  }

  const activePeriod = useMemo(
    () => periods.find((p) => p.status === "open"),
    [periods]
  );

  async function generatePeriod() {
    const ok = confirm(
      "Generate Tahun Anggaran Baru?\n\n" +
        "• Sistem membuat periode baru\n" +
        "• Konteks keuangan berpindah\n" +
        "• Data lama tetap sebagai histori"
    );
    if (!ok) return;

    setLoading(true);
    try {
      await axios.post("/pengaturan/periode/generate");
      await loadPeriods();
    } finally {
      setLoading(false);
    }
  }

  async function closePeriod(p: AccountingPeriod) {
    if (p.status !== "open") return;

    const ok = confirm(
      `Tutup buku periode ${p.label}?\n\n` +
        "• Transaksi dikunci\n" +
        "• Anggaran dikunci\n" +
        "• Sistem berpindah ke periode berikutnya"
    );
    if (!ok) return;

    setLoading(true);
    try {
      await axios.patch(`/pengaturan/periode/${p.id}/close`);
      await loadPeriods();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full px-4 pb-28 space-y-8">
      {/* ================= HEADER (SERAGAM LEVEL 2) ================= */}
      <PageHeader
        title="Periode Akuntansi"
        subtitle="Kelola tahun anggaran dan kontrol pembukuan"
        icon={<CalendarRange size={18} />}
        gradient
        actions={
          <Link href="/dashboard/pengaturan/system">
            <ActionButton variant="outline" icon={ArrowLeft}>
              Kembali
            </ActionButton>
          </Link>
        }
      />

      {/* ================= CONTENT ================= */}
      <GlassCard className="p-0 overflow-hidden">
        {/* INFO BAR */}
        <div className="px-6 py-4 border-b border-gray-200/60 dark:border-white/10 bg-white/40 dark:bg-white/[0.03]">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Tahun Anggaran Aktif:
            <span className="ml-2 font-semibold text-emerald-600 dark:text-emerald-400">
              {activePeriod?.year ?? "— Belum Ada —"}
            </span>
          </p>
        </div>

        {/* BODY */}
        <div className="p-6 space-y-6">
          {/* ACTION */}
          <div className="flex justify-end">
            <ActionButton
              variant="primary"
              disabled={loading || !!activePeriod}
              onClick={generatePeriod}
              icon={<Sparkles size={16} />}
            >
              Generate Tahun Anggaran Baru
            </ActionButton>
          </div>

          {/* EMPTY */}
          {periods.length === 0 && (
            <div className="p-6 rounded-xl text-center text-sm bg-white/70 dark:bg-white/10 border text-gray-500">
              Belum ada periode akuntansi.
            </div>
          )}

          {/* LIST */}
          <div className="space-y-3">
            {periods.map((p) => {
              const ui = getUiStatus(p, activePeriod);

              return (
                <div
                  key={p.id}
                  className="
                    flex items-center justify-between
                    px-5 py-4 rounded-xl
                    border border-gray-200/60 dark:border-white/10
                    bg-white/60 dark:bg-white/[0.04]
                    hover:bg-white/80 dark:hover:bg-white/[0.07]
                    transition
                  "
                >
                  <div className="space-y-1">
                    <div className="font-medium text-gray-800 dark:text-gray-100">
                      {p.label}
                    </div>
                    <StatusPill color={ui.pill}>
                      {ui.icon}
                      <span className="ml-1">{ui.label}</span>
                    </StatusPill>
                  </div>

                  {ui.type === "active" ? (
                    <ActionButton
                      variant="danger"
                      size="sm"
                      disabled={loading}
                      onClick={() => closePeriod(p)}
                      icon={<Lock size={14} />}
                    >
                      Tutup Buku
                    </ActionButton>
                  ) : (
                    <span className="text-xs text-gray-400">
                      {ui.type === "future"
                        ? "Periode Mendatang"
                        : "Histori"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* FOOTER */}
        <div className="px-6 py-4 border-t border-gray-200/60 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.03] flex justify-between items-center">
          <Link href="/dashboard/pengaturan/sistem">
            <ActionButton variant="secondary">
              Batal
            </ActionButton>
          </Link>

          <p className="text-xs text-gray-500">
            ⚠️ Periode yang ditutup bersifat final dan tidak dapat dibuka kembali.
          </p>
        </div>
      </GlassCard>
    </div>
  );
}
