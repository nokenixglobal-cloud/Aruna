//=================================================================================================
//apps\web\shared\base-features\rfq-center\rfq-participation\components\RFQParticipationFilters.tsx
//=================================================================================================

import SearchInput from "@/components/ui/forms/SearchInput";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import type { RFQParticipationFilter } from "../types/rfq-participation.types";

const options: { label: string; value: RFQParticipationFilter }[] = [
  { label: "Semua", value: "all" },
  { label: "Belum ditawar", value: "NOT_SUBMITTED" },
  { label: "Menunggu", value: "SUBMITTED" },
  { label: "Diterima", value: "ACCEPTED" },
  { label: "Ditolak", value: "REJECTED" },
  { label: "Dibatalkan", value: "WITHDRAWN" },
];

type Props = {
  query: string;
  filter: RFQParticipationFilter;
  count: number;
  total: number;
  onQueryChange: (value: string) => void;
  onFilterChange: (value: RFQParticipationFilter) => void;
};

export default function RFQParticipationFilters({ query, filter, count, total, onQueryChange, onFilterChange }: Props) {
  return <section className="rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-4 shadow-sm sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">Aktivitas supplier</p><h2 className="mt-1 text-lg font-extrabold tracking-tight">Daftar RFQ yang diikuti</h2><p className="mt-1 text-xs text-[var(--text-soft)]">RFQ tetap tercatat di sini meski penawaran belum dikirim.</p></div><span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-bold text-[var(--text-soft)]">{count} <span className="font-medium">dari {total} RFQ</span></span></div>
    <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(240px,0.8fr)_minmax(0,1.2fr)] lg:items-end">
      <SearchInput label="Cari RFQ" value={query} onChange={onQueryChange} placeholder="Judul, referensi, atau penyelenggara..." className="!mb-0" aria-label="Cari RFQ yang diikuti" />
      <div className="min-w-0"><p className="mb-1.5 text-xs font-semibold text-[var(--text-soft)]">Status partisipasi</p><SegmentedControl<RFQParticipationFilter> ariaLabel="Filter status partisipasi RFQ" options={options} value={filter} onChange={onFilterChange} /></div>
    </div>
  </section>;
}
