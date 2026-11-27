"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock3, Plus, RefreshCw, Shuffle, UserRound } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import SearchableSelect, { type SearchableOption } from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import MutasiSummaryCards from "../components/MutasiSummaryCards";
import MutasiFormDrawer from "../components/MutasiFormDrawer";
import MutasiStatusPill from "../components/MutasiStatusPill";
import { useMutasiList } from "../hooks/useMutasiList";
import type { MutasiFilterStatus, MutasiRecord } from "../types/mutasi";
import { formatMutasiDate, getMutasiCounts, matchesMutasiFilter } from "../utils/mutasi";

const filters = [
  { value: "all", label: "Semua" },
  { value: "pending", label: "Menunggu" },
  { value: "approved", label: "Disetujui" },
  { value: "rejected", label: "Ditolak" },
] as const;
const filterOptions: SearchableOption[] = filters.map((item) => ({ value: item.value, label: item.label }));

export default function MutasiListScreen() {
  const router = useRouter();
  const { data, loading, refreshing, error, refresh, reload } = useMutasiList();
  const [filter, setFilter] = useState<MutasiFilterStatus>("all");
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const counts = useMemo(() => getMutasiCounts(data), [data]);
  const rows = useMemo(() => {
    const search = query.trim().toLocaleLowerCase("id-ID");
    return data.filter((row) => {
      if (!matchesMutasiFilter(row.status, filter)) return false;
      if (!search) return true;
      return [row.employee_name, row.old_position_name, row.new_position_name, row.old_placement_name, row.new_placement_name, row.alasan]
        .some((value) => String(value ?? "").toLocaleLowerCase("id-ID").includes(search));
    });
  }, [data, filter, query]);

  const columns: DataTableColumn<MutasiRecord>[] = [
    { key: "number", label: "No.", width: 56, align: "center", render: (_row, index) => <span className="text-xs text-[var(--text-soft)]">{index + 1}</span> },
    { key: "employee_name", label: "Karyawan", width: "19%", render: (row) => <div className="flex min-w-0 items-center gap-2"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><UserRound size={15} /></span><span className="truncate text-sm font-semibold">{row.employee_name || "—"}</span></div> },
    { key: "position", label: "Perubahan Jabatan", width: "22%", render: (row) => <span className="text-xs leading-5">{row.old_position_name || "—"} <span className="px-1 text-[var(--text-soft)]">→</span> <strong>{row.new_position_name || "—"}</strong></span> },
    { key: "placement", label: "Penempatan", width: "20%", render: (row) => <span className="text-xs leading-5">{row.old_placement_name || "—"} <span className="px-1 text-[var(--text-soft)]">→</span> <strong>{row.new_placement_name || "—"}</strong></span> },
    { key: "created_at", label: "Tanggal", width: "15%", render: (row) => <span className="text-xs text-[var(--text-soft)]">{formatMutasiDate(row.created_at)}</span> },
    { key: "status", label: "Status", width: "16%", render: (row) => <MutasiStatusPill status={row.status} /> },
  ];

  return (
    <div className="space-y-5 px-4 pb-28 text-[var(--fg)] md:px-6">
      <PageHeader
        title="Mutasi Karyawan"
        subtitle="Kelola perubahan jabatan dan penempatan karyawan. Proses mengikuti konfigurasi Approval Mutasi Karyawan."
        icon={Shuffle}
        actions={<ActionButton variant="outline" size="sm" icon={RefreshCw} onClick={() => void refresh()} loading={refreshing}>Muat Ulang</ActionButton>}
      />

      <MutasiSummaryCards counts={counts} />

      <GlassCard className="p-4">
        <div className="grid gap-3 sm:grid-cols-[minmax(180px,0.7fr)_minmax(0,1.5fr)] sm:items-end">
          <SearchableSelect
            label="Status Pengajuan"
            ariaLabel="Filter status mutasi"
            options={filterOptions}
            value={filter}
            onChange={(value) => setFilter(value as MutasiFilterStatus)}
            placeholder="Pilih status"
            searchPlaceholder="Cari status..."
            emptyMessage="Status tidak ditemukan"
          />
          <TextInput
            label="Cari Mutasi"
            value={query}
            onChange={setQuery}
            placeholder="Cari nama karyawan, jabatan, atau penempatan"
            iconLeft={<Shuffle size={15} />}
            clearable
          />
        </div>
      </GlassCard>

      <GlassCard className="p-4">
        {error ? (
          <EmptyState title="Data mutasi belum dapat dimuat" description={error} action={<ActionButton size="sm" icon={RefreshCw} onClick={() => void reload()}>Coba Lagi</ActionButton>} />
        ) : !loading && rows.length === 0 ? (
          <EmptyState title={query ? "Mutasi tidak ditemukan" : "Belum ada pengajuan mutasi"} description={query ? "Coba gunakan kata pencarian lain." : "Pengajuan mutasi baru akan tampil di sini dan dapat ditinjau melalui Approval Center."} icon={<Clock3 size={28} />} />
        ) : (
          <DataTable
            columns={columns}
            data={rows}
            loading={loading}
            getRowKey={(row) => row.id}
            onRowClick={(row) => router.push(`/dashboard/hr-payroll/mutasi-karyawan/${row.id}`)}
            minWidth={850}
            emptyText="Tidak ada data untuk filter ini"
            rowClassName="group"
          />
        )}
      </GlassCard>

      <StickyActionCard
        icon={<Shuffle size={18} />}
        title="Mutasi Karyawan"
        description="Ajukan perubahan jabatan atau penempatan."
        action={<ActionButton icon={Plus} onClick={() => setCreateOpen(true)}>Ajukan Mutasi</ActionButton>}
      />
      {createOpen && (
        <MutasiFormDrawer
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreated={() => void reload()}
        />
      )}
    </div>
  );
}
