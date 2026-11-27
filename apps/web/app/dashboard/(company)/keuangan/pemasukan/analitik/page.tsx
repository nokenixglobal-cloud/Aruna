"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, BarChart3, Plus, ReceiptText, WalletCards } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import { useIncomeRecords } from "../hooks/useIncomeRecords";
import { incomeAmount } from "../utils/income-format";

function lastSixMonths() {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const key = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, "0")}`;
    return {
      key,
      label: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(monthDate),
    };
  });
}

export default function IncomeAnalyticsPage() {
  const router = useRouter();
  const { records, loading, error, reload } = useIncomeRecords();

  const months = useMemo(() => {
    const range = lastSixMonths();
    return range.map((month) => {
      const rows = records.filter((record) => String(record.income_date ?? "").slice(0, 7) === month.key);
      return {
        ...month,
        total: rows.reduce((sum, row) => sum + Number(row.amount ?? 0), 0),
        operational: rows.filter((row) => row.source_kind === "OPERATIONAL").reduce((sum, row) => sum + Number(row.amount ?? 0), 0),
        manual: rows.filter((row) => row.source_kind === "MANUAL").reduce((sum, row) => sum + Number(row.amount ?? 0), 0),
        receivable: rows.filter((row) => row.source_kind === "RECEIVABLE").reduce((sum, row) => sum + Number(row.amount ?? 0), 0),
        count: rows.length,
      };
    });
  }, [records]);

  const totals = months.reduce((result, month) => ({
    total: result.total + month.total,
    operational: result.operational + month.operational,
    manual: result.manual + month.manual,
    receivable: result.receivable + month.receivable,
    count: result.count + month.count,
  }), { total: 0, operational: 0, manual: 0, receivable: 0, count: 0 });
  const maxTotal = Math.max(...months.map((month) => month.total), 0);

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader
        title="Analitik Pemasukan"
        subtitle="Bandingkan kas masuk operasional dan manual dalam enam bulan terakhir."
        icon={<BarChart3 size={24} />}
        gradient
        className="mt-6"
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/dashboard/keuangan/pemasukan")}>Pemasukan</ActionButton>}
      />

      {error ? (
        <EmptyState
          title="Analitik belum dapat dimuat"
          description={error}
          action={<ActionButton variant="outline" onClick={reload}>Coba Lagi</ActionButton>}
        />
      ) : loading ? (
        <GlassCard className="p-10 text-center text-sm text-[var(--text-soft)]">Memuat analitik pemasukan…</GlassCard>
      ) : records.length === 0 ? (
        <EmptyState
          title="Belum ada data untuk dianalisis"
          description="Pemasukan dari transaksi unit, pelunasan piutang, dan pencatatan manual akan membentuk analitik di sini."
        />
      ) : (
        <>
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard title="Kas Masuk 6 Bulan" value={incomeAmount(totals.total)} icon={WalletCards} />
            <SummaryCard title="Operasional Unit" value={incomeAmount(totals.operational)} icon={BarChart3} />
            <SummaryCard title="Pemasukan Manual" value={incomeAmount(totals.manual)} icon={ReceiptText} />
            <SummaryCard title="Pelunasan Piutang" value={incomeAmount(totals.receivable)} icon={ReceiptText} />
          </section>

          <GlassCard className="space-y-5 p-4 sm:p-6">
            <div>
              <h2 className="text-sm font-semibold">Tren Kas Masuk Bulanan</h2>
              <p className="mt-1 text-xs text-[var(--text-soft)]">Nilai berdasarkan tanggal penerimaan yang tercatat.</p>
            </div>

            <div className="grid h-56 grid-cols-6 items-end gap-2 border-b border-[var(--border-soft)] pb-2 sm:gap-4">
              {months.map((month) => {
                const height = maxTotal > 0 ? Math.max(month.total > 0 ? 5 : 0, (month.total / maxTotal) * 100) : 0;
                return (
                  <div key={month.key} className="flex h-full min-w-0 flex-col items-center justify-end gap-2">
                    <span className="max-w-full truncate text-center text-[9px] font-medium text-[var(--text-soft)]" title={incomeAmount(month.total)}>
                      {month.total ? incomeAmount(month.total) : "—"}
                    </span>
                    <div className="flex h-36 w-full max-w-14 items-end overflow-hidden rounded-t-lg bg-[var(--surface-soft)]">
                      <div className="mt-auto flex w-full flex-col overflow-hidden rounded-t-lg" style={{ height: `${height}%` }}>
                        <div className="w-full bg-[var(--secondary)]" style={{ flex: `${Math.max(0, month.total - month.operational)} 1 0%` }} title={`Manual dan piutang ${incomeAmount(Math.max(0, month.total - month.operational))}`} />
                        <div className="w-full bg-[var(--primary)]" style={{ flex: `${month.operational} 1 0%` }} title={`Operasional ${incomeAmount(month.operational)}`} />
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold text-[var(--text-soft)]">{month.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-[10px] text-[var(--text-soft)]">
              <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-[var(--primary)]" />Operasional Unit</span>
              <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-[var(--secondary)]" />Manual dan Pelunasan Piutang</span>
            </div>
          </GlassCard>
        </>
      )}

      <StickyActionCard
        icon={<Plus size={17} />}
        title="Catat Pemasukan Manual"
        description="Gunakan untuk penerimaan yang belum masuk otomatis ke ledger."
        action={<ActionButton icon={Plus} onClick={() => router.push("/dashboard/keuangan/pemasukan/tambah")}>Catat Pemasukan</ActionButton>}
      />
    </div>
  );
}
