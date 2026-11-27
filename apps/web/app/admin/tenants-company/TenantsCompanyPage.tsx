//==========================================================
// apps/web/app/admin/tenants-company/TenantsCompanyPage.tsx
//==========================================================

"use client";

import { AlertTriangle, Building2, Power, Trash2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import AdminGuard from "../adminGuard";

import PageHeader from "@/components/ui/common/PageHeader";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import type { TenantCompany } from "./types/tenantsCompany.types";

import useTenantsCompany from "./hooks/useTenantsCompany";

import TenantsCompanyToolbar from "./components/TenantsCompanyToolbar";
import TenantsCompanyStatistics from "./components/TenantsCompanyStatistics";
import TenantsCompanyTable from "./components/TenantsCompanyTable";
import TenantsCompanyEmpty from "./components/TenantsCompanyEmpty";

export default function TenantsCompanyPage() {
  const router = useRouter();
  const [pendingStatus, setPendingStatus] = useState<TenantCompany | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);
  const [actionError, setActionError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<TenantCompany | null>(null);
  const [savingDelete, setSavingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const {
    loading,
    loadError,
    filtered,
    filter,
    statistics,
    kabupatenOptions,
    setSearch,
    setStatus,
    setKabupaten,
    updateCompanyStatus,
    deleteCompany,
    reload,
  } = useTenantsCompany();

  const confirmStatusChange = async () => {
    if (!pendingStatus) return;
    setSavingStatus(true);
    setActionError("");
    try {
      await updateCompanyStatus(pendingStatus, pendingStatus.status !== "Aktif");
      setPendingStatus(null);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Status company gagal diperbarui.");
    } finally {
      setSavingStatus(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setSavingDelete(true);
    setDeleteError("");
    try {
      await deleteCompany(pendingDelete);
      setPendingDelete(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Company gagal dihapus permanen.");
    } finally {
      setSavingDelete(false);
    }
  };

  const canDeletePending = Boolean(
    pendingDelete &&
    pendingDelete.status === "Tidak Aktif" &&
    pendingDelete.deletion_eligible &&
    Number(pendingDelete.jumlah_unit_aktif ?? 0) === 0,
  );

  return (

    <AdminGuard>

      <div className="space-y-8">

        <PageHeader
          title="Tenant Company"
          subtitle="Kelola seluruh data perusahaan tenant yang terdaftar."
          icon={Building2}
        />

        <TenantsCompanyStatistics
          statistics={statistics}
        />

        <TenantsCompanyToolbar
          search={filter.search}
          status={filter.status}
          kabupatenId={filter.kabupatenId}
          kabupatenOptions={kabupatenOptions}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
          onKabupatenChange={setKabupaten}
        />

        {loading ? (

          <div
            className="
              rounded-3xl

              border
              border-slate-200
              dark:border-white/10

              bg-white/60
              dark:bg-white/5

              p-16

              text-center

              text-slate-500
              dark:text-slate-400
            "
          >
            Memuat data tenant company...
          </div>

        ) : loadError ? (
          <div role="alert" className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-200">
            <AlertTriangle size={20} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Data tenant company gagal dimuat</p>
              <p className="mt-1 text-sm">{loadError}</p>
              <button type="button" onClick={() => void reload()} className="mt-3 text-sm font-semibold underline">Coba lagi</button>
            </div>
          </div>

        ) : filtered.length === 0 ? (

          <TenantsCompanyEmpty
            search={filter.search}
            status={filter.status}
            kabupatenId={filter.kabupatenId}
          />

        ) : (

          <TenantsCompanyTable
            data={filtered}
            onDetail={(company) => router.push(`/admin/tenants-company/${company.id}`)}
            onDelete={(company) => {
              setDeleteError("");
              setPendingDelete(company);
            }}
            onToggle={(company) => {
              setActionError("");
              setPendingStatus(company);
            }}
          />

        )}

      </div>

      <BaseModal
        open={Boolean(pendingStatus)}
        onClose={() => !savingStatus && setPendingStatus(null)}
        title={pendingStatus?.status === "Aktif" ? "Nonaktifkan Company" : "Aktifkan Company"}
        subtitle="Konfirmasi perubahan status akun company."
        icon={<Power size={18} />}
        size="sm"
        role="alertdialog"
        closeOnOverlay={!savingStatus}
        closeOnEsc={!savingStatus}
        footer={(
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <ActionButton variant="outline" disabled={savingStatus} onClick={() => setPendingStatus(null)} className="w-full sm:w-auto sm:min-w-28">Batal</ActionButton>
            <ActionButton variant="primary" loading={savingStatus} disabled={savingStatus} onClick={confirmStatusChange} className="w-full sm:w-auto sm:min-w-32">
              {savingStatus ? "Menyimpan…" : "Ya, Lanjutkan"}
            </ActionButton>
          </div>
        )}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">
          Company <strong className="text-[var(--fg)]">{pendingStatus?.nama_perusahaan}</strong> akan {pendingStatus?.status === "Aktif" ? "dinonaktifkan beserta unit usahanya. Akun owner dan karyawan tetap dapat login sebagai Buyer" : "diaktifkan kembali"}.
        </p>
        {actionError && <p role="alert" className="mt-3 text-sm text-red-600">{actionError}</p>}
      </BaseModal>

      <BaseModal
        open={Boolean(pendingDelete)}
        onClose={() => !savingDelete && setPendingDelete(null)}
        title="Hapus Permanen Company"
        subtitle="Penghapusan otomatis berlaku setelah 12 bulan nonaktif."
        icon={<Trash2 size={18} />}
        size="md"
        role="alertdialog"
        closeOnOverlay={!savingDelete}
        closeOnEsc={!savingDelete}
        footer={(
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <ActionButton variant="outline" disabled={savingDelete} onClick={() => setPendingDelete(null)} className="w-full sm:w-auto sm:min-w-28">Batal</ActionButton>
            <ActionButton variant="danger" loading={savingDelete} disabled={savingDelete || !canDeletePending} onClick={confirmDelete} className="w-full sm:w-auto sm:min-w-40">
              {savingDelete ? "Menghapus…" : "Hapus Permanen"}
            </ActionButton>
          </div>
        )}
      >
        <div className="space-y-3 text-sm leading-6 text-[var(--text-soft)]">
          <p>Company <strong className="text-[var(--fg)]">{pendingDelete?.nama_perusahaan}</strong> beserta seluruh data unit dan data turunannya akan dihapus permanen. Akun owner dan karyawan tetap tersimpan, dapat login sebagai Buyer, dan role Buyer mereka tidak berubah.</p>
          {!pendingDelete?.deletion_eligible && <p className="rounded-xl border border-amber-300/60 bg-amber-50 px-3 py-2 text-amber-900 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-100">Belum memenuhi masa nonaktif 12 bulan. Sistem akan menghapusnya otomatis setelah memenuhi masa tersebut.</p>}
          {Number(pendingDelete?.jumlah_unit_aktif ?? 0) > 0 && <p className="rounded-xl border border-amber-300/60 bg-amber-50 px-3 py-2 text-amber-900 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-100">Masih ada unit aktif. Nonaktifkan seluruh unit sebelum penghapusan.</p>}
          {canDeletePending && <p className="rounded-xl border border-red-300/60 bg-red-50 px-3 py-2 text-red-900 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-100">Masa nonaktif sudah mencapai 12 bulan. Penghapusan manual dapat dilakukan sekarang.</p>}
          {deleteError && <p role="alert" className="rounded-xl border border-red-300/60 bg-red-50 px-3 py-2 text-red-800 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-200">{deleteError}</p>}
        </div>
      </BaseModal>

    </AdminGuard>

  );

}
