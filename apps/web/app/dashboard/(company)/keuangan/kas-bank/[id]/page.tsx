"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowDownCircle, ArrowLeft, ArrowUpCircle, CalendarDays, Wallet } from "lucide-react";

import axios from "@/lib/axios";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";

type Period = "Hari ini" | "Minggu ini" | "Bulan ini" | "Tahun ini" | "Custom";
type LedgerMutation = {
  id: string;
  date: string;
  type: "IN" | "OUT";
  description: string;
  reference: string;
  sourceType: string;
  amount: number;
};
type LedgerRow = LedgerMutation & { no: number; dateLabel: string; amountLabel: string };

const toDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const periodRange = (period: Exclude<Period, "Custom">) => {
  const today = new Date();
  const end = toDateKey(today);
  if (period === "Hari ini") return { from: end, to: end };
  if (period === "Minggu ini") {
    const start = new Date(today);
    const day = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - day);
    return { from: toDateKey(start), to: end };
  }
  if (period === "Bulan ini") return { from: toDateKey(new Date(today.getFullYear(), today.getMonth(), 1)), to: end };
  return { from: toDateKey(new Date(today.getFullYear(), 0, 1)), to: end };
};

const formatRupiah = (value: number) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
const formatDate = (value: string) => {
  if (!value) return "-";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
};

export default function AccountMutationPage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const router = useRouter();

  const [accountName, setAccountName] = useState("Rekening");
  const [balance, setBalance] = useState(0);
  const [mutations, setMutations] = useState<LedgerMutation[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [period, setPeriod] = useState<Period>("Bulan ini");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [filtersReady, setFiltersReady] = useState(false);

  useEffect(() => {
    const initialRange = periodRange("Bulan ini");
    setStartDate(initialRange.from);
    setEndDate(initialRange.to);
    setFiltersReady(true);
  }, []);

  const loadData = useCallback(async () => {
    if (!id || !filtersReady) return;
    setLoading(true);
    setLoadError("");
    try {
      const [accountResponse, balanceResponse, ledgerResponse] = await Promise.all([
        axios.get(`/company/accounting/cash-accounts/${id}`),
        axios.get(`/company/accounting/cash-ledger/${id}/balance`),
        axios.get(`/company/accounting/cash-ledger/${id}`, {
          params: { start_date: startDate || undefined, end_date: endDate || undefined },
        }),
      ]);
      const account = accountResponse.data?.data ?? accountResponse.data;
      const ledger = Array.isArray(ledgerResponse.data) ? ledgerResponse.data : ledgerResponse.data?.data ?? [];
      setAccountName(account?.account_name ?? account?.name ?? "Rekening");
      setBalance(Number(balanceResponse.data?.balance ?? 0));
      setMutations(ledger.map((item: any, index: number) => ({
        id: String(item.id ?? `${item.posting_date}-${item.source_reference ?? index}`),
        date: String(item.posting_date ?? ""),
        type: Number(item.amount_in ?? 0) > 0 ? "IN" : "OUT",
        description: String(item.description ?? "-"),
        reference: String(item.source_reference ?? "-"),
        sourceType: String(item.source_type ?? "-"),
        amount: Number(item.amount_in || item.amount_out || 0),
      })));
    } catch (error: any) {
      console.error("LOAD ACCOUNT MUTATIONS ERROR", error);
      setMutations([]);
      setLoadError(error?.response?.data?.message ?? "Mutasi rekening belum dapat dimuat. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }, [id, startDate, endDate, filtersReady]);

  useEffect(() => { void loadData(); }, [loadData]);

  const totalIn = useMemo(() => mutations.reduce((sum, item) => item.type === "IN" ? sum + item.amount : sum, 0), [mutations]);
  const totalOut = useMemo(() => mutations.reduce((sum, item) => item.type === "OUT" ? sum + item.amount : sum, 0), [mutations]);

  const tableData: LedgerRow[] = mutations.map((mutation, index) => ({
    ...mutation,
    no: index + 1,
    dateLabel: formatDate(mutation.date),
    amountLabel: formatRupiah(mutation.amount),
  }));

  const columns: DataTableColumn<LedgerRow>[] = [
    { key: "no", label: "No", width: 58, align: "center" },
    { key: "dateLabel", label: "Tanggal", width: 140 },
    { key: "description", label: "Keterangan", cellClassName: "font-medium" },
    { key: "reference", label: "Referensi", width: 170 },
    { key: "sourceType", label: "Sumber", width: 140 },
    {
      key: "type",
      label: "Arah",
      width: 120,
      render: (row) => <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${row.type === "IN" ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"}`}>{row.type === "IN" ? "Masuk" : "Keluar"}</span>,
    },
    { key: "amountLabel", label: "Nominal", width: 190, align: "right", cellClassName: "font-bold text-[var(--fg)]" },
  ];

  const handlePeriodChange = (value: string) => {
    const next = value as Period;
    setPeriod(next);
    if (next !== "Custom") {
      const range = periodRange(next);
      setStartDate(range.from);
      setEndDate(range.to);
    }
  };

  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <PageHeader
        title={`Mutasi ${accountName}`}
        subtitle="Riwayat dana masuk dan keluar pada rekening ini."
        icon={<Wallet size={24} />}
        className="mt-6"
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>}
      />

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><CalendarDays size={17} /></span>
          <div>
            <h2 className="text-sm font-bold">Filter Mutasi</h2>
            <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Saldo rekening tetap menampilkan saldo saat ini; daftar mutasi mengikuti periode.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
          <SearchableSelect
            label="Periode"
            value={period}
            onChange={(value) => handlePeriodChange(String(value))}
            options={(["Hari ini", "Minggu ini", "Bulan ini", "Tahun ini", "Custom"] as Period[]).map((value) => ({ label: value, value }))}
          />
          {period === "Custom" && (
            <>
              <DatePicker
                label="Dari Tanggal"
                value={startDate}
                onChange={(value) => setStartDate(value ?? "")}
                maxDate={endDate ? new Date(`${endDate}T00:00:00`) : undefined}
                placeholder="Pilih tanggal awal"
              />
              <DatePicker
                label="Sampai Tanggal"
                value={endDate}
                onChange={(value) => setEndDate(value ?? "")}
                minDate={startDate ? new Date(`${startDate}T00:00:00`) : undefined}
                placeholder="Pilih tanggal akhir"
              />
            </>
          )}
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard title="Saldo Saat Ini" value={formatRupiah(balance)} icon={Wallet} accent="blue" />
        <SummaryCard title="Masuk pada Periode" value={formatRupiah(totalIn)} icon={ArrowDownCircle} accent="emerald" />
        <SummaryCard title="Keluar pada Periode" value={formatRupiah(totalOut)} icon={ArrowUpCircle} accent="red" />
      </div>

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">Daftar Mutasi</h2>
            <p className="mt-1 text-xs text-[var(--text-soft)]">{accountName} · {period === "Custom" ? `${startDate || "Awal"} sampai ${endDate || "Sekarang"}` : period}</p>
          </div>
          {!loading && <span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text-soft)]">{mutations.length} mutasi</span>}
        </div>
        {loadError && !loading ? (
          <EmptyState
            title="Mutasi belum dapat dimuat"
            description={loadError}
            action={<ActionButton variant="outline" onClick={() => void loadData()}>Muat Ulang</ActionButton>}
          />
        ) : !loading && mutations.length === 0 ? (
          <EmptyState title="Belum ada mutasi pada periode ini" description="Pilih rentang tanggal lain atau kembali lagi setelah ada transaksi pada rekening ini." />
        ) : (
          <DataTable columns={columns} data={tableData} loading={loading} getRowKey={(row) => row.id} minWidth={950} headerVariant="theme" />
        )}
      </GlassCard>
    </div>
  );
}
