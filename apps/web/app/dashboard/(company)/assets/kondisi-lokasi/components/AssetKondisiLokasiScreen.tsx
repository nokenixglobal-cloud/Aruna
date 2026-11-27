"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, Boxes, ClipboardList, MapPin, MoveRight, PackageCheck, Plus } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import SearchInput from "@/components/ui/forms/SearchInput";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";

import { useAssetConditionLocation } from "../hooks/useAssetConditionLocation";
import type { CompanyAssetRow } from "../types/asset-condition-location";
import { assetConditionLocationSearchText, getConditionTone } from "../utils/asset-condition-location.utils";

type AssetRow = CompanyAssetRow & { rowNumber: number; conditionLabel: string; locationLabel: string; statusLabel: string };

export default function AssetKondisiLokasiScreen() {
  const router = useRouter();
  const { assets, loading, error, reload } = useAssetConditionLocation();
  const [search, setSearch] = useState("");

  const summary = useMemo(() => ({
    total: assets.length,
    withCondition: assets.filter((asset) => Boolean(asset.kondisi?.name || asset.kondisi_id)).length,
    withLocation: assets.filter((asset) => Boolean(asset.location?.name || asset.location_id)).length,
    incomplete: assets.filter((asset) => !asset.kondisi_id || !asset.location_id).length,
  }), [assets]);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    if (!query) return assets;
    return assets.filter((asset) => assetConditionLocationSearchText(asset).includes(query));
  }, [assets, search]);

  const rows = useMemo<AssetRow[]>(() => filtered.map((asset, index) => ({
    ...asset,
    rowNumber: index + 1,
    conditionLabel: asset.kondisi?.name || "Belum diatur",
    locationLabel: asset.location?.name || "Belum ditempatkan",
    statusLabel: asset.status?.name || "—",
  })), [filtered]);

  const columns: DataTableColumn<AssetRow>[] = [
    { key: "rowNumber", label: "No", width: 58, align: "center" },
    {
      key: "nama_aset",
      label: "Aset",
      width: 250,
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-[var(--fg)]">{row.nama_aset}</p>
          <p className="mt-0.5 truncate text-[10px] text-[var(--text-soft)]">{row.kategori?.name || "Kategori belum diatur"}</p>
        </div>
      ),
    },
    {
      key: "conditionLabel",
      label: "Kondisi",
      width: 180,
      render: (row) => {
        const tone = getConditionTone(row.kondisi?.name);
        const toneClass = tone === "success"
          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          : tone === "warning"
            ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
            : "bg-[var(--surface-soft)] text-[var(--text-soft)]";
        return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${toneClass}`}>{row.conditionLabel}</span>;
      },
    },
    { key: "locationLabel", label: "Lokasi Penempatan", width: 210 },
    { key: "statusLabel", label: "Status Aset", width: 150 },
    {
      key: "nilai_perolehan",
      label: "Nilai Perolehan",
      width: 160,
      align: "right",
      render: (row) => row.nilai_perolehan == null
        ? "—"
        : `Rp ${Number(row.nilai_perolehan).toLocaleString("id-ID")}`,
    },
  ];

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader
        title="Kondisi & Lokasi Aset"
        subtitle="Pantau aset terdaftar dan catat perubahan kondisi atau lokasi penempatannya."
        icon={<MapPin size={24} />}
        className="mt-6"
      />

      {!loading && !error && assets.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard icon={Boxes} label="Total Aset" value={summary.total} accent="blue" />
          <SummaryCard icon={PackageCheck} label="Kondisi Terisi" value={summary.withCondition} accent="emerald" />
          <SummaryCard icon={MapPin} label="Lokasi Terisi" value={summary.withLocation} accent="cyan" />
          <SummaryCard icon={ClipboardList} label="Perlu Dilengkapi" value={summary.incomplete} accent="amber" />
        </div>
      )}

      {!loading && !error && assets.length === 0 ? (
        <EmptyState
          title="Belum ada aset terdaftar"
          description="Daftarkan aset terlebih dahulu. Setelah tersimpan, kondisi dan lokasi aset akan dipantau dari halaman ini."
          variant="dashed"
          className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] px-6"
        />
      ) : (
        <GlassCard className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-base font-bold">Kondisi dan Lokasi Terkini</h2>
              <p className="mt-1 text-xs text-[var(--text-soft)]">Pilih baris aset untuk membuka detail registrasinya.</p>
            </div>
            <div className="w-full sm:w-80">
              <SearchInput value={search} onChange={(value) => setSearch(String(value))} placeholder="Cari aset, kategori, kondisi, lokasi..." />
            </div>
          </div>

          {error ? (
            <EmptyState title="Data aset belum dapat dimuat" description={error} actionLabel="Muat Ulang" onAction={reload} variant="compact" />
          ) : !loading && rows.length === 0 ? (
            <EmptyState title="Aset tidak ditemukan" description="Coba kata kunci nama aset, kondisi, atau lokasi yang lain." variant="compact" />
          ) : (
            <DataTable
              columns={columns}
              data={rows}
              loading={loading}
              getRowKey={(row) => row.id}
              onRowClick={(row) => router.push(`/dashboard/assets/registration/detail/${row.id}`)}
              minWidth={1030}
              headerVariant="theme"
            />
          )}
        </GlassCard>
      )}

      {!loading && !error && (
        <StickyActionCard
          icon={assets.length > 0 ? <Activity size={18} /> : <Plus size={18} />}
          title={assets.length > 0 ? "Perbarui Kondisi/Lokasi" : "Daftarkan Aset"}
          description={assets.length > 0
            ? "Catat perubahan kondisi fisik atau lokasi aset beserta tanggal dan keterangannya."
            : "Tambahkan aset terlebih dahulu agar kondisi dan lokasi penempatannya dapat dipantau."}
          action={assets.length > 0
            ? <ActionButton icon={MoveRight} onClick={() => router.push("/dashboard/assets/kondisi-lokasi/mutasi")}>Perbarui Kondisi/Lokasi</ActionButton>
            : <ActionButton icon={Plus} onClick={() => router.push("/dashboard/assets/registration/tambah")}>Daftarkan Aset</ActionButton>}
        />
      )}
    </div>
  );
}
