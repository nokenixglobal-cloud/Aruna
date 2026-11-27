"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, ReceiptText, Search, WalletCards } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import IncomeRecordsTable from "../components/IncomeRecordsTable";
import { useIncomeRecords } from "../hooks/useIncomeRecords";
import { incomeAmount } from "../utils/income-format";

const SOURCE_OPTIONS = [
  { value: "all", label: "Semua Sumber" },
  { value: "OPERATIONAL", label: "Operasional Unit" },
  { value: "RECEIVABLE", label: "Pelunasan Piutang" },
  { value: "MANUAL", label: "Pemasukan Manual" },
];

export default function IncomeHistoryPage() {
  const router = useRouter();
  const { records, loading, error, reload } = useIncomeRecords();
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("all");
  const [unit, setUnit] = useState("all");
  const [month, setMonth] = useState("");

  const unitOptions = useMemo(() => [
    { value: "all", label: "Semua Penempatan" },
    ...Array.from(new Map(records
      .filter((record) => record.company_unit_id && record.company_unit_name)
      .map((record) => [record.company_unit_id!, record.company_unit_name!] as const))
      .entries())
      .map(([value, label]) => ({ value, label })),
  ], [records]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("id-ID");
    return records.filter((record) => {
      const matchesSource = source === "all" || record.source_kind === source;
      const matchesUnit = unit === "all"
        ? true
        : unit === "head-office"
          ? !record.company_unit_id
          : record.company_unit_id === unit;
      const matchesMonth = !month || String(record.income_date ?? "").slice(0, 7) === month;
      const content = [
        record.type_name,
        record.category_name,
        record.description,
        record.reference_no,
        record.account_name,
        record.payment_method,
        record.company_unit_name,
        record.source_label,
      ].join(" ").toLocaleLowerCase("id-ID");
      return matchesSource && matchesUnit && matchesMonth && (!normalized || content.includes(normalized));
    });
  }, [records, query, source, unit, month]);

  const filteredTotal = filtered.reduce((sum, record) => sum + Number(record.amount ?? 0), 0);
  const sourceOptions = unitOptions.some((option) => option.value === "head-office")
    ? unitOptions
    : [...unitOptions, { value: "head-office", label: "Kantor Pusat" }];

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader
        title="Riwayat Pemasukan"
        subtitle="Telusuri seluruh kas masuk berdasarkan sumber, periode, dan penempatan."
        icon={<ReceiptText size={24} />}
        gradient
        className="mt-6"
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/dashboard/keuangan/pemasukan")}>Pemasukan</ActionButton>}
      />

      {error ? (
        <EmptyState
          title="Riwayat pemasukan belum dapat dimuat"
          description={error}
          action={<ActionButton variant="outline" onClick={reload}>Coba Lagi</ActionButton>}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SummaryCard title="Transaksi Ditemukan" value={String(filtered.length)} icon={ReceiptText} />
            <SummaryCard title="Total Kas Masuk" value={incomeAmount(filteredTotal)} icon={WalletCards} />
          </div>

          <GlassCard className="space-y-4 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <TextInput
                label="Cari Transaksi"
                value={query}
                onChange={setQuery}
                placeholder="Keterangan, bukti, akun…"
                iconLeft={<Search size={15} />}
                clearable
              />
              <SearchableSelect
                label="Sumber Pemasukan"
                options={SOURCE_OPTIONS}
                value={source}
                onChange={setSource}
                placeholder="Semua sumber"
              />
              <SearchableSelect
                label="Penempatan"
                options={sourceOptions}
                value={unit}
                onChange={setUnit}
                placeholder="Semua penempatan"
              />
              <DatePicker
                label="Periode"
                selectionMode="month"
                value={month}
                onChange={(value) => setMonth(value ?? "")}
                placeholder="Semua bulan"
              />
            </div>

            {(query || source !== "all" || unit !== "all" || month) && (
              <div className="flex justify-end">
                <ActionButton
                  variant="ghost"
                  size="sm"
                  onClick={() => { setQuery(""); setSource("all"); setUnit("all"); setMonth(""); }}
                >
                  Hapus Filter
                </ActionButton>
              </div>
            )}
          </GlassCard>

          {filtered.length || loading ? (
            <IncomeRecordsTable records={filtered} loading={loading} />
          ) : (
            <EmptyState
              title={records.length ? "Tidak ada transaksi yang cocok" : "Belum ada pemasukan"}
              description={records.length
                ? "Coba ubah sumber, penempatan, periode, atau kata pencarian."
                : "Pemasukan dari operasional unit, pelunasan piutang, dan pencatatan manual akan tampil di sini."}
              action={records.length
                ? <ActionButton variant="outline" onClick={() => { setQuery(""); setSource("all"); setUnit("all"); setMonth(""); }}>Reset Filter</ActionButton>
                : undefined}
            />
          )}
        </>
      )}

      <StickyActionCard
        icon={<Plus size={17} />}
        title="Pemasukan Manual"
        description="Catat penerimaan di luar penjualan unit dan pelunasan piutang."
        action={<ActionButton icon={Plus} onClick={() => router.push("/dashboard/keuangan/pemasukan/tambah")}>Catat Pemasukan</ActionButton>}
      />
    </div>
  );
}
