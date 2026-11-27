"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Boxes,
  CalendarDays,
  CheckCircle2,
  Eye,
  PackagePlus,
  Pencil,
  RefreshCw,
  Trash2,
  Wallet,
} from "lucide-react";

import axios from "@/lib/axios";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import SearchInput from "@/components/ui/forms/SearchInput";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import BaseModal from "@/components/modals/BaseModal";
import useTenantFeature from "@/hooks/useTenantFeature";

type Asset = {
  id: string;
  nama_aset: string;
  kategori?: { name?: string } | null;
  location?: { name?: string } | null;
  kondisi?: { name?: string } | null;
  status?: { name?: string } | null;
  tipe_aset?: string | null;
  ownership_type?: string | null;
  tanggal_perolehan?: string | null;
  tanggal_mulai_sewa?: string | null;
  tanggal_akhir_sewa?: string | null;
  nilai_perolehan?: number | string | null;
};

type TableAsset = Asset & { no: number; dateLabel: string; valueLabel: string };
type Notice = { title: string; description: string; kind: "success" | "error" };

const unwrapRows = (response: any): Asset[] => {
  const rows = response?.data?.data ?? response?.data ?? [];
  return Array.isArray(rows) ? rows : [];
};

function getOwnershipType(asset: Asset) {
  return String(asset.tipe_aset ?? asset.ownership_type ?? "milik").toLowerCase();
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("id-ID");
}

function formatRupiah(value?: number | string | null) {
  const amount = Number(value ?? 0);
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

function StatusBadge({ value, tone = "neutral" }: { value: string; tone?: "neutral" | "success" | "warning" }) {
  const styles = {
    neutral: "bg-[var(--surface-soft)] text-[var(--text-soft)]",
    success: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    warning: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  };
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold ${styles[tone]}`}>{value}</span>;
}

export default function AssetRegistrationScreen() {
  const router = useRouter();
  const { canLoadData, canEdit } = useTenantFeature();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<Asset | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const loadAssets = useCallback(async () => {
    if (!canLoadData) {
      setAssets([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError("");
    try {
      const response = await axios.get("/assets/company-assets");
      setAssets(unwrapRows(response));
    } catch (error) {
      console.error("LOAD ASSETS ERROR", error);
      setLoadError("Data aset belum dapat dimuat. Periksa koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }, [canLoadData]);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets, reloadKey]);

  const summary = useMemo(() => {
    const active = assets.filter((asset) => String(asset.status?.name ?? "").toLowerCase() === "aktif").length;
    const totalValue = assets.reduce((sum, asset) => sum + Number(asset.nilai_perolehan ?? 0), 0);
    return { total: assets.length, active, inactive: assets.length - active, totalValue };
  }, [assets]);

  const filteredAssets = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    if (!query) return assets;
    return assets.filter((asset) => [
      asset.nama_aset,
      asset.kategori?.name,
      asset.location?.name,
      asset.status?.name,
      asset.kondisi?.name,
    ].some((value) => String(value ?? "").toLocaleLowerCase("id-ID").includes(query)));
  }, [assets, search]);

  const tableData = useMemo<TableAsset[]>(() => filteredAssets.map((asset, index) => {
    const isRental = getOwnershipType(asset) === "sewa";
    return {
      ...asset,
      no: index + 1,
      dateLabel: isRental
        ? `${formatDate(asset.tanggal_mulai_sewa)} – ${formatDate(asset.tanggal_akhir_sewa)}`
        : formatDate(asset.tanggal_perolehan),
      valueLabel: formatRupiah(asset.nilai_perolehan),
    };
  }), [filteredAssets]);

  const columns: DataTableColumn<TableAsset>[] = [
    { key: "no", label: "No", width: 58, align: "center" },
    { key: "dateLabel", label: "Tanggal", width: 180 },
    {
      key: "nama_aset",
      label: "Nama Aset",
      width: 220,
      render: (row) => <span className="font-semibold text-[var(--fg)]">{row.nama_aset || "Aset tanpa nama"}</span>,
    },
    {
      key: "ownership_type",
      label: "Kepemilikan",
      width: 125,
      render: (row) => {
        const isRental = getOwnershipType(row) === "sewa";
        return <StatusBadge value={isRental ? "Sewa" : "Milik"} tone={isRental ? "warning" : "success"} />;
      },
    },
    { key: "kategori", label: "Kategori", width: 160, render: (row) => row.kategori?.name ?? "—" },
    { key: "location", label: "Lokasi", width: 150, render: (row) => row.location?.name ?? "—" },
    { key: "kondisi", label: "Kondisi", width: 125, render: (row) => row.kondisi?.name ?? "—" },
    {
      key: "status",
      label: "Status",
      width: 115,
      render: (row) => {
        const value = row.status?.name ?? "Belum diatur";
        return <StatusBadge value={value} tone={value.toLowerCase() === "aktif" ? "success" : "neutral"} />;
      },
    },
    { key: "valueLabel", label: "Nilai Perolehan", width: 180, align: "right", cellClassName: "font-semibold tabular-nums" },
    {
      key: "actions",
      label: "Aksi",
      width: canEdit ? 128 : 72,
      align: "center",
      render: (row) => (
        <div className="flex items-center justify-center gap-1">
          <ActionButton
            icon={Eye}
            variant="ghost"
            size="sm"
            title="Lihat detail"
            aria-label={`Lihat detail ${row.nama_aset}`}
            onClick={() => router.push(`/dashboard/assets/registration/detail/${row.id}`)}
          />
          {canEdit && (
            <>
              <ActionButton
                icon={Pencil}
                variant="ghost"
                size="sm"
                title="Ubah aset"
                aria-label={`Ubah ${row.nama_aset}`}
                onClick={() => router.push(`/dashboard/assets/registration/edit/${row.id}`)}
              />
              <ActionButton
                icon={Trash2}
                variant="ghost"
                size="sm"
                title="Hapus aset"
                aria-label={`Hapus ${row.nama_aset}`}
                className="!text-[var(--danger)]"
                onClick={() => setDeleteTarget(row)}
              />
            </>
          )}
        </div>
      ),
    },
  ];

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await axios.delete(`/assets/company-assets/${deleteTarget.id}`);
      setAssets((current) => current.filter((asset) => asset.id !== deleteTarget.id));
      setNotice({ title: "Aset dihapus", description: `${deleteTarget.nama_aset} berhasil dihapus dari daftar aset company.`, kind: "success" });
      setDeleteTarget(null);
    } catch (error) {
      console.error("DELETE ASSET ERROR", error);
      setDeleteTarget(null);
      setNotice({ title: "Aset gagal dihapus", description: "Perubahan belum tersimpan. Muat ulang data dan coba kembali.", kind: "error" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader
        title="Registrasi Aset"
        subtitle="Kelola aset milik dan sewa, nilai perolehan, kondisi, lokasi, serta penanggung jawabnya."
        icon={<Boxes size={24} />}
        className="mt-6"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="Jumlah Aset" value={String(summary.total)} icon={Boxes} accent="blue" />
        <SummaryCard title="Nilai Perolehan" value={formatRupiah(summary.totalValue)} icon={Wallet} accent="emerald" />
        <SummaryCard title="Aset Aktif" value={String(summary.active)} icon={CheckCircle2} accent="cyan" />
        <SummaryCard title="Status Lainnya" value={String(summary.inactive)} icon={CalendarDays} accent="amber" />
      </div>

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">Daftar Aset</h2>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Pilih baris untuk membuka detail aset.</p>
          </div>
          <div className="w-full sm:w-80">
            <SearchInput value={search} onChange={(value) => setSearch(String(value))} placeholder="Cari nama, kategori, lokasi..." />
          </div>
        </div>

        {!canLoadData ? (
          <EmptyState title="Pilih company untuk melihat aset" description="Data aset ditampilkan sesuai company yang sedang dibuka." variant="compact" />
        ) : loadError ? (
          <EmptyState
            title="Data aset belum dapat dimuat"
            description={loadError}
            actionLabel="Muat Ulang"
            onAction={() => setReloadKey((current) => current + 1)}
            variant="compact"
          />
        ) : !loading && assets.length === 0 ? (
          <EmptyState
            title="Belum ada aset terdaftar"
            description={canEdit ? "Mulai dari tombol Registrasi Aset pada bagian bawah halaman." : "Aset company akan tampil di sini setelah didaftarkan oleh pengguna yang berwenang."}
            variant="dashed"
          />
        ) : !loading && filteredAssets.length === 0 ? (
          <EmptyState title="Aset tidak ditemukan" description="Coba kata kunci nama aset, kategori, atau lokasi yang lain." variant="compact" />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            loading={loading}
            getRowKey={(row) => row.id}
            onRowClick={(row) => router.push(`/dashboard/assets/registration/detail/${row.id}`)}
            minWidth={1370}
            headerVariant="theme"
            emptyText="Belum ada aset pada pencarian ini."
          />
        )}
      </GlassCard>

      {canEdit && (
        <StickyActionCard
          icon={<PackagePlus size={18} />}
          title="Registrasi Aset"
          description="Catat aset baru milik atau sewa company."
          action={<ActionButton icon={PackagePlus} onClick={() => router.push("/dashboard/assets/registration/tambah")}>Tambah Aset</ActionButton>}
        />
      )}

      <BaseModal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Hapus aset?"
        subtitle="Aset akan dihapus dari daftar company."
        icon={<Trash2 size={18} />}
        role="alertdialog"
        footer={
          <>
            <ActionButton variant="outline" disabled={deleting} onClick={() => setDeleteTarget(null)}>Batal</ActionButton>
            <ActionButton variant="danger" icon={Trash2} loading={deleting} onClick={() => void handleDelete()}>Hapus Aset</ActionButton>
          </>
        }
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">
          Data <strong className="text-[var(--fg)]">{deleteTarget?.nama_aset}</strong> akan dihapus. Pastikan aset ini memang tidak lagi diperlukan.
        </p>
      </BaseModal>

      <BaseModal
        open={Boolean(notice)}
        onClose={() => setNotice(null)}
        title={notice?.title}
        subtitle={notice?.kind === "success" ? "Perubahan berhasil diproses." : "Perubahan belum berhasil diproses."}
        icon={notice?.kind === "success" ? <CheckCircle2 size={18} /> : <RefreshCw size={18} />}
        footer={<ActionButton onClick={() => setNotice(null)}>Mengerti</ActionButton>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{notice?.description}</p>
      </BaseModal>
    </div>
  );
}
