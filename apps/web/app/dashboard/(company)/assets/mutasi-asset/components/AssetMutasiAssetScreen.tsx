"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, Boxes, CalendarClock, MapPin, PackageCheck, Plus } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import SearchInput from "@/components/ui/forms/SearchInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";

import { useAssetMovements } from "../hooks/useAssetMovements";
import type { AssetMovementRow } from "../types/asset-movement";
import { formatMovementDate, movementSearchText } from "../utils/asset-movement.utils";

type MovementTableRow = AssetMovementRow & { rowNumber: number; dateLabel: string; placementStatus: string };

export default function AssetMutasiAssetScreen() {
  const router = useRouter();
  const { assets, locations, movements, loading, error, reload } = useAssetMovements();
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("");

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return movements.filter((movement) => {
      const movementDate = movement.tanggal_mutasi ?? movement.tanggal_mulai;
      const matchesQuery = !query || movementSearchText(movement).includes(query);
      const matchesMonth = !month || String(movementDate ?? "").slice(0, 7) === month;
      return matchesQuery && matchesMonth;
    });
  }, [month, movements, search]);

  const summary = useMemo(() => ({
    assets: assets.length,
    movements: movements.length,
    movedAssets: new Set(movements.map((movement) => movement.asset_id)).size,
    currentLocations: new Set(assets.map((asset) => asset.location_id).filter(Boolean)).size,
  }), [assets, movements]);

  const rows = useMemo<MovementTableRow[]>(() => filtered.map((movement, index) => ({
    ...movement,
    rowNumber: index + 1,
    dateLabel: formatMovementDate(movement.tanggal_mutasi ?? movement.tanggal_mulai),
    placementStatus: movement.tanggal_selesai ? "Digantikan" : "Lokasi saat ini",
  })), [filtered]);

  const columns: DataTableColumn<MovementTableRow>[] = [
    { key: "rowNumber", label: "No", width: 58, align: "center" },
    { key: "dateLabel", label: "Tanggal Mutasi", width: 145 },
    {
      key: "asset",
      label: "Aset",
      width: 220,
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-[var(--fg)]">{row.asset?.nama_aset || "Aset tidak ditemukan"}</p>
          <p className="mt-0.5 truncate text-[10px] text-[var(--text-soft)]">{row.asset?.kategori?.name || "Tanpa kategori"}</p>
        </div>
      ),
    },
    { key: "dari_lokasi", label: "Dari Lokasi", width: 185, render: (row) => row.dari_lokasi?.name || "Belum tercatat" },
    { key: "ke_lokasi", label: "Ke Lokasi", width: 185, render: (row) => row.ke_lokasi?.name || "Lokasi tidak tersedia" },
    {
      key: "placementStatus",
      label: "Status Penempatan",
      width: 150,
      render: (row) => (
        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${row.tanggal_selesai ? "bg-slate-500/10 text-slate-500" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"}`}>
          {row.placementStatus}
        </span>
      ),
    },
    { key: "keterangan", label: "Keterangan", width: 230, render: (row) => row.keterangan || "—" },
  ];

  const noAssets = !loading && !error && assets.length === 0;
  const noLocations = !loading && !error && assets.length > 0 && locations.length === 0;

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader
        title="Mutasi Aset"
        subtitle="Catat dan telusuri perpindahan lokasi aset company. Perubahan PIC dikelola dari modul PIC Aset."
        icon={<ArrowLeftRight size={24} />}
        className="mt-6"
      />

      {!loading && !error && assets.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard icon={Boxes} label="Total Aset" value={summary.assets} accent="blue" />
          <SummaryCard icon={ArrowLeftRight} label="Mutasi Lokasi" value={summary.movements} accent="indigo" />
          <SummaryCard icon={PackageCheck} label="Aset Termutasi" value={summary.movedAssets} accent="emerald" />
          <SummaryCard icon={MapPin} label="Lokasi Aktif Terisi" value={summary.currentLocations} accent="cyan" />
        </div>
      )}

      {noAssets ? (
        <EmptyState
          title="Belum ada aset terdaftar"
          description="Daftarkan aset terlebih dahulu. Setelah aset memiliki lokasi, perpindahannya dapat dicatat dari modul ini."
          variant="dashed"
          className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] px-6"
        />
      ) : noLocations ? (
        <EmptyState
          title="Lokasi aset belum diatur"
          description="Tambahkan lokasi tujuan pada Pengaturan Aset sebelum mencatat perpindahan."
          variant="dashed"
          className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] px-6"
        />
      ) : (
        <GlassCard className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-base font-bold">Riwayat Perpindahan Lokasi</h2>
              <p className="mt-1 text-xs text-[var(--text-soft)]">Riwayat berasal dari lokasi asal, tujuan, dan tanggal perubahan yang tersimpan pada aset.</p>
            </div>
            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto lg:min-w-[520px]">
              <SearchInput value={search} onChange={setSearch} placeholder="Cari aset, lokasi, keterangan..." />
              <DatePicker label="Periode Mutasi" selectionMode="month" value={month} onChange={(value) => setMonth(value ?? "")} placeholder="Semua periode" />
            </div>
          </div>

          {error ? (
            <EmptyState title="Riwayat mutasi belum dapat dimuat" description={error} actionLabel="Muat Ulang" onAction={reload} variant="compact" />
          ) : !loading && movements.length === 0 ? (
            <EmptyState title="Belum ada riwayat mutasi lokasi" description="Perpindahan lokasi aset yang dicatat akan muncul di sini. Penempatan awal aset tidak dihitung sebagai mutasi." variant="dashed" />
          ) : !loading && rows.length === 0 ? (
            <EmptyState title="Riwayat tidak ditemukan" description="Ubah kata kunci atau periode untuk melihat catatan mutasi lainnya." variant="compact" />
          ) : (
            <DataTable
              columns={columns}
              data={rows}
              loading={loading}
              getRowKey={(row) => row.id}
              minWidth={1120}
              headerVariant="theme"
            />
          )}
        </GlassCard>
      )}

      {!loading && !error && (
        <StickyActionCard
          icon={noAssets ? <Plus size={18} /> : noLocations ? <MapPin size={18} /> : <CalendarClock size={18} />}
          title={noAssets ? "Daftarkan Aset" : noLocations ? "Atur Lokasi Aset" : "Mutasi Lokasi Aset"}
          description={noAssets
            ? "Registrasikan aset sebelum mencatat perpindahan lokasi."
            : noLocations
              ? "Tambahkan lokasi tujuan agar perpindahan aset dapat dicatat."
              : "Pilih aset dan lokasi tujuan untuk mencatat perpindahan beserta tanggalnya."}
          action={noAssets
            ? <ActionButton icon={Plus} onClick={() => router.push("/dashboard/assets/registration/tambah")}>Daftarkan Aset</ActionButton>
            : noLocations
              ? <ActionButton icon={MapPin} onClick={() => router.push("/dashboard/assets/pengaturan/lokasi-aset")}>Atur Lokasi</ActionButton>
              : <ActionButton icon={MapPin} onClick={() => router.push("/dashboard/assets/mutasi-asset/tambah")}>Mutasi Lokasi</ActionButton>}
        />
      )}
    </div>
  );
}
