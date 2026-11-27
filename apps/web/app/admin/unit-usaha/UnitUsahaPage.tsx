//===============================================
//apps\web\app\admin\unit-usaha\UnitUsahaPage.tsx
//===============================================
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Power, Trash2 } from "lucide-react";
import AdminGuard from "../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import type { UnitUsaha } from "./types/unit-usaha.types";
import UnitUsahaStatistics from "./components/UnitUsahaStatistics";
import UnitUsahaToolbar from "./components/UnitUsahaToolbar";
import UnitUsahaTable from "./components/UnitUsahaTable";
import UnitUsahaEmpty from "./components/UnitUsahaEmpty";
import useUnitUsaha from "./hooks/useUnitUsaha";

export default function UnitUsahaPage() {
  const router = useRouter();
  const [pendingStatus, setPendingStatus] = useState<UnitUsaha | null>(null);
  const [pendingDelete, setPendingDelete] = useState<UnitUsaha | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const {
    loading,
    loadError,
    filter,
    statistics,
    filteredUnits,
    bidangUsahaList,
    kabupatenOptions,
    setSearch,
    setBidangUsaha,
    setStatus,
    setKabupaten,
    updateUnitStatus,
    deleteUnit,
    loadData,
  } = useUnitUsaha();

  const confirmStatusChange = async () => {
    if (!pendingStatus) return;
    setSaving(true);
    setActionError("");
    try {
      await updateUnitStatus(pendingStatus, !pendingStatus.unit_is_active);
      setPendingStatus(null);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Status unit usaha gagal diperbarui.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setSaving(true);
    setActionError("");
    try {
      await deleteUnit(pendingDelete);
      setPendingDelete(null);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unit usaha gagal dihapus permanen.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminGuard>
      <div className="space-y-8">
        <PageHeader
          title="Unit Usaha"
          subtitle="Pantau status, paket berlangganan, dan jatuh tempo setiap unit usaha perusahaan."
          icon={Building2}
        />

        <UnitUsahaStatistics statistics={statistics} />

        <UnitUsahaToolbar
          search={filter.search}
          bidangUsaha={filter.bidangUsaha}
          status={filter.status}
          kabupatenId={filter.kabupatenId}
          bidangUsahaList={bidangUsahaList}
          kabupatenOptions={kabupatenOptions}
          onSearchChange={setSearch}
          onBidangUsahaChange={setBidangUsaha}
          onStatusChange={setStatus}
          onKabupatenChange={setKabupaten}
        />

        {loading ? (
          <div className="rounded-3xl border border-slate-200 bg-white/60 p-16 text-center text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">Memuat data unit usaha…</div>
        ) : loadError ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-200">
            <p className="font-semibold">Data unit usaha gagal dimuat</p>
            <p className="mt-1">{loadError}</p>
            <button type="button" onClick={() => void loadData()} className="mt-3 font-semibold underline">Coba lagi</button>
          </div>
        ) : filteredUnits.length === 0 ? (
          <UnitUsahaEmpty
            search={filter.search}
            bidangUsaha={filter.bidangUsaha}
            status={filter.status}
            kabupatenId={filter.kabupatenId}
          />
        ) : (
          <UnitUsahaTable
            data={filteredUnits}
            onDetail={(unit) => router.push(`/admin/unit-usaha/${encodeURIComponent(unit.id)}`)}
            onToggle={(unit) => { setActionError(""); setPendingStatus(unit); }}
            onDelete={(unit) => { setActionError(""); setPendingDelete(unit); }}
          />
        )}
      </div>

      <BaseModal
        open={Boolean(pendingStatus)}
        onClose={() => !saving && setPendingStatus(null)}
        title={pendingStatus?.unit_is_active ? "Nonaktifkan Unit Usaha" : "Aktifkan Unit Usaha"}
        subtitle="Konfirmasi perubahan status unit usaha."
        icon={<Power size={18} />}
        size="sm"
        role="alertdialog"
        closeOnOverlay={!saving}
        closeOnEsc={!saving}
        footer={(
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <ActionButton variant="outline" disabled={saving} onClick={() => setPendingStatus(null)} className="w-full sm:w-auto sm:min-w-28">Batal</ActionButton>
            <ActionButton variant="primary" loading={saving} disabled={saving} onClick={() => void confirmStatusChange()} className="w-full sm:w-auto sm:min-w-32">{saving ? "Menyimpan…" : "Ya, Lanjutkan"}</ActionButton>
          </div>
        )}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">Unit <strong className="text-[var(--fg)]">{pendingStatus?.nama_unit}</strong> pada <strong className="text-[var(--fg)]">{pendingStatus?.nama_perusahaan}</strong> akan {pendingStatus?.unit_is_active ? "dinonaktifkan" : "diaktifkan kembali"}.</p>
        {pendingStatus && !pendingStatus.company_is_active && <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">Company sedang nonaktif. Unit tidak dapat diaktifkan sampai Company aktif kembali.</p>}
        {actionError && <p role="alert" className="mt-3 text-sm text-red-600">{actionError}</p>}
      </BaseModal>

      <BaseModal
        open={Boolean(pendingDelete)}
        onClose={() => !saving && setPendingDelete(null)}
        title="Hapus Permanen Unit Usaha"
        subtitle="Penghapusan permanen mengikuti masa retensi yang ditetapkan sistem."
        icon={<Trash2 size={18} />}
        size="md"
        role="alertdialog"
        closeOnOverlay={!saving}
        closeOnEsc={!saving}
        footer={(
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <ActionButton variant="outline" disabled={saving} onClick={() => setPendingDelete(null)} className="w-full sm:w-auto sm:min-w-28">Batal</ActionButton>
            <ActionButton variant="danger" loading={saving} disabled={saving} onClick={() => void confirmDelete()} className="w-full sm:w-auto sm:min-w-40">{saving ? "Menghapus…" : "Hapus Permanen"}</ActionButton>
          </div>
        )}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">Unit <strong className="text-[var(--fg)]">{pendingDelete?.nama_unit}</strong> beserta data yang khusus dimiliki unit ini akan dihapus permanen. Akun pengguna tetap dipertahankan.</p>
        {actionError && <p role="alert" className="mt-3 text-sm text-red-600">{actionError}</p>}
      </BaseModal>
    </AdminGuard>
  );
}
