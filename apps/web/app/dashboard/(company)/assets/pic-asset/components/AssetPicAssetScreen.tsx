"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRightLeft,
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  MapPin,
  Pencil,
  Trash2,
  UserRoundCheck,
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

type PicAssignment = {
  id: string;
  asset_id: string;
  manpower_id: string;
  location_id?: string | null;
  tanggal_mulai?: string;
  tanggal_selesai?: string | null;
  is_active?: boolean;
  asset?: {
    nama_aset?: string;
    jumlah?: number;
    satuan?: string;
    kategori?: { name?: string };
  };
  manpower?: {
    nama?: string;
    no_hp?: string;
    jabatan?: { name?: string };
    unit_usaha?: { name?: string };
    penempatan_type?: string;
  };
  location?: { name?: string };
};

type TableRow = PicAssignment & { no: number; dateLabel: string; placement: string; statusLabel: string };

const getRows = (response: any): PicAssignment[] => {
  const rows = response?.data?.data ?? response?.data ?? [];
  return Array.isArray(rows) ? rows : [];
};

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("id-ID");
}

export default function AssetPicAssetScreen() {
  const router = useRouter();
  const [assignments, setAssignments] = useState<PicAssignment[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [endTarget, setEndTarget] = useState<PicAssignment | null>(null);
  const [ending, setEnding] = useState(false);
  const [notice, setNotice] = useState<{ title: string; message: string; success: boolean } | null>(null);

  const loadAssignments = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const response = await axios.get("/assets/assets-pic");
      setAssignments(getRows(response));
    } catch (error) {
      console.error("LOAD PIC ASSET ERROR", error);
      setLoadError("Daftar penugasan belum dapat dimuat. Periksa koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAssignments();
  }, [loadAssignments, reloadKey]);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    if (!query) return assignments;
    return assignments.filter((item) => [
      item.asset?.nama_aset,
      item.asset?.kategori?.name,
      item.manpower?.nama,
      item.manpower?.jabatan?.name,
      item.manpower?.unit_usaha?.name,
      item.location?.name,
      item.manpower?.no_hp,
    ].some((value) => String(value ?? "").toLocaleLowerCase("id-ID").includes(query)));
  }, [assignments, search]);

  const summary = useMemo(() => ({
    assignments: assignments.filter((item) => item.is_active !== false).length,
    assets: new Set(assignments.filter((item) => item.is_active !== false).map((item) => item.asset_id)).size,
    people: new Set(assignments.filter((item) => item.is_active !== false).map((item) => item.manpower_id)).size,
    locations: new Set(assignments.filter((item) => item.is_active !== false).map((item) => item.location_id).filter(Boolean)).size,
  }), [assignments]);

  const rows = useMemo<TableRow[]>(() => filtered.map((item, index) => ({
    ...item,
    no: index + 1,
    dateLabel: formatDate(item.tanggal_mulai),
    placement: item.manpower?.unit_usaha?.name || (item.manpower?.penempatan_type === "company" ? "Kantor Pusat" : "—"),
    statusLabel: item.is_active === false ? "Berakhir" : "Aktif",
  })), [filtered]);

  const columns: DataTableColumn<TableRow>[] = [
    { key: "no", label: "No", width: 58, align: "center" },
    {
      key: "asset",
      label: "Aset",
      width: 210,
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-[var(--fg)]">{row.asset?.nama_aset || "Aset"}</p>
          <p className="mt-0.5 truncate text-[10px] text-[var(--text-soft)]">{row.asset?.kategori?.name || "Tanpa kategori"}</p>
        </div>
      ),
    },
    {
      key: "manpower",
      label: "Penanggung Jawab",
      width: 190,
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{row.manpower?.nama || "—"}</p>
          <p className="mt-0.5 truncate text-[10px] text-[var(--text-soft)]">{row.manpower?.jabatan?.name || "Jabatan belum diatur"}</p>
        </div>
      ),
    },
    { key: "placement", label: "Penempatan", width: 155 },
    { key: "location", label: "Lokasi Aset", width: 145, render: (row) => row.location?.name || "—" },
    { key: "dateLabel", label: "Mulai Bertanggung Jawab", width: 165 },
    {
      key: "statusLabel",
      label: "Status",
      width: 112,
      render: (row) => (
        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${row.is_active === false ? "bg-slate-500/10 text-slate-500" : "bg-emerald-500/10 text-emerald-600"}`}>
          {row.statusLabel}
        </span>
      ),
    },
    { key: "tanggal_selesai", label: "Berakhir", width: 130, render: (row) => formatDate(row.tanggal_selesai || undefined) },
    { key: "no_hp", label: "Kontak", width: 145, render: (row) => row.manpower?.no_hp || "—" },
    {
      key: "actions",
      label: "Aksi",
      width: 136,
      align: "center",
      render: (row) => (
        <div className="flex items-center justify-center gap-1">
          <ActionButton icon={Eye} variant="ghost" size="sm" title="Detail serah terima" aria-label="Detail serah terima" onClick={() => router.push(`/dashboard/assets/pic-asset/detail/${row.id}`)} />
          {row.is_active !== false && <ActionButton icon={Pencil} variant="ghost" size="sm" title="Ubah detail aktif" aria-label="Ubah detail aktif" onClick={() => router.push(`/dashboard/assets/pic-asset/edit/${row.id}`)} />}
          {row.is_active !== false && <ActionButton icon={Trash2} variant="ghost" size="sm" title="Akhiri penugasan" aria-label="Akhiri penugasan PIC" className="!text-[var(--danger)]" onClick={() => setEndTarget(row)} />}
        </div>
      ),
    },
  ];

  const handleEndAssignment = async () => {
    if (!endTarget) return;
    setEnding(true);
    try {
      await axios.delete(`/assets/assets-pic/${endTarget.id}`);
      setAssignments((current) => current.filter((item) => item.id !== endTarget.id));
      setEndTarget(null);
      setNotice({ title: "Penugasan diakhiri", message: `Penugasan ${endTarget.asset?.nama_aset || "aset"} kepada ${endTarget.manpower?.nama || "PIC"} ditutup dan tetap tersimpan sebagai riwayat.`, success: true });
    } catch (error) {
      console.error("END PIC ASSIGNMENT ERROR", error);
      setEndTarget(null);
      setNotice({ title: "Penugasan gagal diakhiri", message: "Riwayat belum berubah. Muat ulang data lalu coba kembali.", success: false });
    } finally {
      setEnding(false);
    }
  };

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader title="PIC Aset" subtitle="Pantau penanggung jawab aset, serah terima aktif, dan riwayat penugasannya." icon={<UserRoundCheck size={24} />} className="mt-6" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="Penugasan Aktif" value={String(summary.assignments)} icon={UserRoundCheck} accent="blue" />
        <SummaryCard title="Aset Dikelola" value={String(summary.assets)} icon={Building2} accent="emerald" />
        <SummaryCard title="PIC Aktif" value={String(summary.people)} icon={CheckCircle2} accent="cyan" />
        <SummaryCard title="Lokasi Terisi" value={String(summary.locations)} icon={MapPin} accent="amber" />
      </div>

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">Daftar Penugasan PIC</h2>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Daftar memuat penugasan aktif dan riwayat yang telah berakhir.</p>
          </div>
          <div className="w-full sm:w-80">
            <SearchInput value={search} onChange={(value) => setSearch(String(value))} placeholder="Cari aset, PIC, jabatan, lokasi..." />
          </div>
        </div>

        {loadError ? (
          <EmptyState title="Penugasan belum dapat dimuat" description={loadError} actionLabel="Muat Ulang" onAction={() => setReloadKey((value) => value + 1)} variant="compact" />
        ) : !loading && assignments.length === 0 ? (
          <EmptyState title="Belum ada penugasan PIC" description="Catat serah terima untuk menetapkan penanggung jawab aset. Riwayat setiap penugasan akan tersimpan di daftar ini." variant="dashed" />
        ) : !loading && filtered.length === 0 ? (
          <EmptyState title="Penugasan tidak ditemukan" description="Coba kata kunci PIC, aset, jabatan, atau lokasi yang lain." variant="compact" />
        ) : (
          <DataTable
            columns={columns}
            data={rows}
            loading={loading}
            getRowKey={(row) => row.id}
            onRowClick={(row) => router.push(`/dashboard/assets/pic-asset/detail/${row.id}`)}
            minWidth={1280}
            headerVariant="theme"
          />
        )}
      </GlassCard>

      <StickyActionCard
        icon={<ArrowRightLeft size={18} />}
        title="Serah Terima Aset"
        description="Catat perpindahan tanggung jawab aset kepada PIC berikutnya."
        action={<ActionButton icon={ArrowRightLeft} onClick={() => router.push("/dashboard/assets/pic-asset/serah-terima")}>Serah Terima</ActionButton>}
      />

      <BaseModal
        open={Boolean(endTarget)}
        onClose={() => !ending && setEndTarget(null)}
        title="Akhiri penugasan PIC?"
        subtitle="Penugasan ditutup dan riwayat serah terima tetap tersimpan."
        icon={<Trash2 size={18} />}
        role="alertdialog"
        footer={
          <>
            <ActionButton variant="outline" disabled={ending} onClick={() => setEndTarget(null)}>Batal</ActionButton>
            <ActionButton variant="danger" icon={Trash2} loading={ending} onClick={() => void handleEndAssignment()}>Akhiri Penugasan</ActionButton>
          </>
        }
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">
          Penugasan <strong className="text-[var(--fg)]">{endTarget?.asset?.nama_aset}</strong> oleh <strong className="text-[var(--fg)]">{endTarget?.manpower?.nama}</strong> akan berakhir. Data tetap tersedia pada riwayat aset.
        </p>
      </BaseModal>

      <BaseModal
        open={Boolean(notice)}
        onClose={() => setNotice(null)}
        title={notice?.title}
        subtitle={notice?.success ? "Riwayat penugasan diperbarui." : "Data belum berubah."}
        icon={notice?.success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
        footer={<ActionButton onClick={() => setNotice(null)}>Mengerti</ActionButton>}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">{notice?.message}</p>
      </BaseModal>
    </div>
  );
}
