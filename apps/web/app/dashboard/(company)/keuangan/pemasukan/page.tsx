"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownToLine, ArrowUpRight, History, Plus, ReceiptText, WalletCards } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import IncomeRecordsTable from "./components/IncomeRecordsTable";
import { useIncomeRecords } from "./hooks/useIncomeRecords";
import type { IncomeSourceKind } from "./types/income";
import { currentMonthKey, incomeAmount } from "./utils/income-format";

export default function IncomeDashboardPage() {
  const router = useRouter();
  const { records, loading, error, reload } = useIncomeRecords();
  const month = currentMonthKey();

  const currentMonthRecords = useMemo(
    () => records.filter((record) => String(record.income_date ?? "").slice(0, 7) === month),
    [records, month],
  );

  const summary = useMemo(() => {
    const totalBy = (source: IncomeSourceKind) => currentMonthRecords
      .filter((record) => record.source_kind === source)
      .reduce((sum, record) => sum + Number(record.amount ?? 0), 0);

    return {
      total: currentMonthRecords.reduce((sum, record) => sum + Number(record.amount ?? 0), 0),
      operational: totalBy("OPERATIONAL"),
      manual: totalBy("MANUAL"),
      receivable: totalBy("RECEIVABLE"),
    };
  }, [currentMonthRecords]);

  const recent = records.slice(0, 6);

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader
        title="Pemasukan"
        subtitle="Pantau kas masuk dari transaksi unit dan pencatatan manual perusahaan."
        icon={<WalletCards size={24} />}
        gradient
        className="mt-6"
      />

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="Kas Masuk Bulan Ini" value={incomeAmount(summary.total)} icon={ArrowDownToLine} />
        <SummaryCard title="Penjualan Unit" value={incomeAmount(summary.operational)} icon={ArrowUpRight} />
        <SummaryCard title="Pemasukan Manual" value={incomeAmount(summary.manual)} icon={WalletCards} />
        <SummaryCard title="Pelunasan Piutang" value={incomeAmount(summary.receivable)} icon={ReceiptText} />
      </section>

      {error ? (
        <EmptyState
          title="Data pemasukan belum dapat dimuat"
          description={error}
          action={<ActionButton variant="outline" onClick={reload}>Coba Lagi</ActionButton>}
        />
      ) : (
        <GlassCard className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-soft)] pb-3">
            <div>
              <h2 className="text-sm font-semibold">Transaksi Terbaru</h2>
              <p className="mt-1 text-xs text-[var(--text-soft)]">Sumber operasional, pelunasan piutang, dan pencatatan manual.</p>
            </div>
            <ActionButton variant="outline" icon={History} onClick={() => router.push("/dashboard/keuangan/pemasukan/list")}>
              Riwayat
            </ActionButton>
          </div>

          {loading ? (
            <IncomeRecordsTable records={[]} loading />
          ) : recent.length ? (
            <IncomeRecordsTable records={recent} />
          ) : (
            <EmptyState
              title="Belum ada pemasukan"
              description="Penerimaan kas dari operasional unit atau pencatatan manual akan muncul di sini."
            />
          )}
        </GlassCard>
      )}

      <StickyActionCard
        icon={<Plus size={17} />}
        title="Catat Pemasukan Manual"
        description="Gunakan untuk penerimaan yang belum tercatat otomatis dari transaksi unit atau pelunasan piutang."
        action={<ActionButton icon={Plus} onClick={() => router.push("/dashboard/keuangan/pemasukan/tambah")}>Catat Pemasukan</ActionButton>}
      />
    </div>
  );
}
