//===============================================================================
//apps\web\app\dashboard\(company)\keuangan\pengaturan\periode-akuntansi\page.tsx
//===============================================================================
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "@/lib/axios";
import {
  ArrowLeft,
  CalendarRange,
  Clock3,
  Lock,
  Sparkles,
  Unlock,
} from "lucide-react";
import { useRouter } from "next/navigation";

import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import StatusPill from "@/components/ui/common/StatusPill";
import BaseModal from "@/components/modals/BaseModal";

type AccountingPeriod = {
  id: string;
  year: number;
  month: number;
  label?: string | null;
  status: "open" | "closed" | "prepared" | string;
  note?: string | null;
};

type PendingAction =
  | { type: "generate" }
  | { type: "close"; period: AccountingPeriod }
  | null;

function periodLabel(period: Pick<AccountingPeriod, "year" | "month" | "label">) {
  return period.label || new Date(Number(period.year), Number(period.month) - 1, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" });
}

function statusFor(period: AccountingPeriod, active?: AccountingPeriod) {
  if (period.status === "open") return { label: "Aktif", color: "emerald" as const, kind: "active" as const };
  if (active && (period.year < active.year || (period.year === active.year && period.month < active.month))) {
    return { label: "Ditutup", color: "rose" as const, kind: "closed" as const };
  }
  return { label: "Akan Datang", color: "amber" as const, kind: "future" as const };
}

export default function AccountingPeriodsPage() {
  const router = useRouter();
  const [periods, setPeriods] = useState<AccountingPeriod[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState("");
  const [error, setError] = useState("");
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const activePeriod = useMemo(() => periods.find((period) => period.status === "open"), [periods]);
  const sortedPeriods = useMemo(
    () => [...periods].sort((a, b) => Number(a.year) - Number(b.year) || Number(a.month) - Number(b.month)),
    [periods],
  );

  const loadPeriods = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get("/pengaturan/periode");
      const raw = Array.isArray(response.data) ? response.data : response.data?.data ?? [];
      const normalized = (Array.isArray(raw) ? raw : []).map((period: AccountingPeriod) => ({
        ...period,
        label: periodLabel(period),
      }));
      setPeriods(normalized);
    } catch (cause) {
      setPeriods([]);
      setError(cause instanceof Error ? cause.message : "Periode akuntansi gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadPeriods(); }, [loadPeriods]);

  const requestGeneratePeriod = () => {
    if (activePeriod || busyAction || error || loading) return;
    setPendingAction({ type: "generate" });
  };

  const requestClosePeriod = (period: AccountingPeriod) => {
    if (period.status !== "open" || busyAction) return;
    setPendingAction({ type: "close", period });
  };

  const confirmPendingAction = async () => {
    if (!pendingAction || busyAction) return;

    const action = pendingAction;
    setPendingAction(null);
    setError("");

    if (action.type === "generate") {
      setBusyAction("generate");
      try {
        await axios.post("/pengaturan/periode/generate");
        await loadPeriods();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Tahun anggaran baru gagal dibuat.");
      } finally {
        setBusyAction("");
      }
      return;
    }

    setBusyAction(action.period.id);
    try {
      await axios.patch(`/pengaturan/periode/${encodeURIComponent(action.period.id)}/close`);
      await loadPeriods();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Periode gagal ditutup.");
    } finally {
      setBusyAction("");
    }
  };

  const pendingTitle = pendingAction?.type === "generate"
    ? "Generate tahun anggaran baru?"
    : pendingAction?.type === "close"
      ? `Tutup buku ${periodLabel(pendingAction.period)}?`
      : "Konfirmasi aksi";

  const pendingDescription = pendingAction?.type === "generate"
    ? "Sistem akan membuat periode baru dan menyimpan periode sebelumnya sebagai histori."
    : pendingAction?.type === "close"
      ? "Transaksi dan anggaran pada periode ini akan dikunci setelah tutup buku."
      : "Pilih aksi yang ingin dilanjutkan.";

  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <PageHeader
        title="Periode Akuntansi"
        subtitle="Kelola tahun anggaran, periode aktif, dan proses tutup buku."
        icon={<CalendarRange size={23} />}
        className="mt-6"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.push("/dashboard/keuangan/pengaturan")}
          >
            Kembali
          </ActionButton>
        }
      />

      <div className="flex items-start gap-3 px-1 py-1">
        <CalendarRange
          size={20}
          className="mt-0.5 shrink-0 text-[var(--primary)]"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="text-base font-semibold text-[var(--fg)]">Tahun Anggaran Aktif</p>
          <p className="mt-0.5 text-xs leading-5 text-[var(--text-soft)]">
            {activePeriod
              ? `Periode ${activePeriod.year} sedang berjalan.`
              : "Belum ada periode yang aktif. Generate tahun anggaran untuk memulai pencatatan."}
          </p>
        </div>
      </div>

      {error ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 px-4 py-3 text-sm text-[var(--danger)]">
          <span>{error}</span>
          <ActionButton variant="outline" onClick={() => void loadPeriods()}>Coba lagi</ActionButton>
        </div>
      ) : null}

      {loading ? (
        <GlassCard className="p-6 text-sm text-[var(--text-soft)]">Memuat periode akuntansi…</GlassCard>
      ) : error ? null : sortedPeriods.length === 0 ? (
        <EmptyState
          title="Belum ada periode akuntansi"
          description="Periode pertama dapat dibuat setelah konfigurasi perusahaan siap."
          icon={<CalendarRange className="h-12 w-12 text-[var(--brand-primary)]" strokeWidth={1.5} />}
        />
      ) : (
        <GlassCard className="overflow-hidden p-0">
          <div className="border-b border-[var(--border-soft)] px-5 py-4">
            <h2 className="text-sm font-black text-[var(--fg)]">Daftar Periode</h2>
            <p className="mt-1 text-xs text-[var(--text-soft)]">{sortedPeriods.length} periode tercatat</p>
          </div>
          <div>
            {sortedPeriods.map((period, index) => {
              const status = statusFor(period, activePeriod);
              return (
                <div key={period.id} className={`flex flex-wrap items-center justify-between gap-3 px-5 py-4 ${index < sortedPeriods.length - 1 ? "border-b border-[var(--border-soft)]" : ""}`}>
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-soft)] text-[var(--primary)]">
                      {status.kind === "active" ? <Clock3 size={16} /> : status.kind === "closed" ? <Lock size={16} /> : <Unlock size={16} />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-[var(--fg)]">{periodLabel(period)}</p>
                      <StatusPill color={status.color}>{status.label}</StatusPill>
                    </div>
                  </div>
                  {status.kind === "active" ? (
                    <ActionButton
                      variant="danger"
                      size="sm"
                      disabled={busyAction !== ""}
                      loading={busyAction === period.id}
                      onClick={() => requestClosePeriod(period)}
                      icon={Lock}
                    >
                      Tutup Buku
                    </ActionButton>
                  ) : (
                    <span className="text-xs text-[var(--text-soft)]">{status.kind === "future" ? "Periode mendatang" : "Histori"}</span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="border-t border-[var(--border-soft)] bg-[var(--surface-soft)]/60 px-5 py-3 text-xs text-[var(--text-soft)]">
            Periode yang ditutup bersifat final. Transaksi dan anggaran pada periode tersebut akan terkunci.
          </div>
        </GlassCard>
      )}

      <StickyActionCard
        icon={<Sparkles size={18} />}
        title="Tahun anggaran baru"
        description="Buat periode akuntansi baru dan simpan periode sebelumnya sebagai histori."
        action={
          <ActionButton
            variant="primary"
            disabled={loading || Boolean(error) || busyAction !== "" || Boolean(activePeriod)}
            loading={busyAction === "generate"}
            onClick={requestGeneratePeriod}
            icon={Sparkles}
          >
            Generate Tahun Anggaran
          </ActionButton>
        }
      />

      <BaseModal
        open={pendingAction !== null}
        onClose={() => setPendingAction(null)}
        title={pendingTitle}
        subtitle={pendingDescription}
        icon={<CalendarRange size={20} />}
        size="sm"
        role="alertdialog"
        closeOnOverlay={busyAction === ""}
        closeOnEsc={busyAction === ""}
      >
        <div className="flex justify-end gap-2 border-t border-[var(--border-soft)] pt-4">
          <ActionButton
            variant="outline"
            disabled={busyAction !== ""}
            onClick={() => setPendingAction(null)}
          >
            Batal
          </ActionButton>
          <ActionButton
            variant={pendingAction?.type === "close" ? "danger" : "primary"}
            loading={busyAction !== ""}
            disabled={pendingAction === null || busyAction !== ""}
            onClick={() => void confirmPendingAction()}
            icon={pendingAction?.type === "close" ? Lock : Sparkles}
          >
            {pendingAction?.type === "close" ? "Tutup Buku" : "Ya, Generate"}
          </ActionButton>
        </div>
      </BaseModal>
    </div>
  );
}
