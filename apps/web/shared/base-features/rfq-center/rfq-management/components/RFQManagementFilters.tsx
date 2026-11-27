//============================================================================================
//apps\web\shared\base-features\rfq-center\rfq-management\components\RFQManagementFilters.tsx
//============================================================================================

import SearchInput from "@/components/ui/forms/SearchInput";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import type { RFQManagementFilter } from "../types/rfq-management.types";

const filters: { label: string; value: RFQManagementFilter }[] = [
  { label: "Semua", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Dipublikasikan", value: "published" },
  { label: "Ditutup", value: "closed" },
];

type Props = {
  query: string;
  filter: RFQManagementFilter;
  count: number;
  total: number;
  onQueryChange: (value: string) => void;
  onFilterChange: (value: RFQManagementFilter) => void;
  scopeLabel: string;
};

export default function RFQManagementFilters({ query, filter, count, total, onQueryChange, onFilterChange, scopeLabel }: Props) {
  return <section className="rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-4 shadow-sm sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">Portofolio pengadaan</p><h2 className="mt-1 text-lg font-extrabold tracking-tight">Daftar RFQ {scopeLabel.toLocaleLowerCase("id-ID")}</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Cari permintaan dan saring berdasarkan status.</p></div>
      <span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-bold text-[var(--text-soft)]">{count} <span className="font-medium">dari {total} RFQ</span></span>
    </div>
    <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(240px,0.8fr)_minmax(0,1.2fr)] lg:items-end">
      <SearchInput label="Cari RFQ" value={query} onChange={onQueryChange} placeholder="Judul, nomor RFQ, atau lokasi..." className="!mb-0" aria-label={`Cari RFQ ${scopeLabel.toLocaleLowerCase("id-ID")}`} />
      <div className="min-w-0"><p className="mb-1.5 text-xs font-semibold text-[var(--text-soft)]">Status permintaan</p><SegmentedControl<RFQManagementFilter> ariaLabel="Filter status RFQ" options={filters} value={filter} onChange={onFilterChange} /></div>
    </div>
  </section>;
}
