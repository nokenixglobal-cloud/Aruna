//==================================================================
//apps\web\app\admin\tenants-seller\components\TenantSellersPage.tsx
//==================================================================
"use client";

import { useState } from "react";
import { AlertTriangle, Store, Power, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import AdminGuard from "../../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TenantSellerToolbar from "./TenantSellerToolbar";
import TenantSellerStatistics from "./TenantSellerStatistics";
import TenantSellerTable from "./TenantSellerTable";
import useTenantSellers from "../hooks/useTenantSellers";
import type { TenantSeller } from "../types/tenant-seller.types";

type PendingAction = { type: "toggle" | "delete"; tenant: TenantSeller } | null;

export default function TenantSellersPage() {
  const router = useRouter();
  const { data, businessFields, kabupatenOptions, filter, loading, error, updateFilter, reload, setStatus, deleteTenant } = useTenantSellers();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  const confirmToggle = async () => {
    if (!pendingAction || pendingAction.type !== "toggle") return;
    setSaving(true);
    setActionError("");
    try {
      await setStatus(pendingAction.tenant, !(pendingAction.tenant.is_active === true || pendingAction.tenant.is_active === 1));
      setPendingAction(null);
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : "Status tenant gagal diperbarui.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingAction || pendingAction.type !== "delete") return;
    setSaving(true);
    setActionError("");
    try {
      await deleteTenant(pendingAction.tenant);
      setPendingAction(null);
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : "Tenant gagal dihapus.");
    } finally {
      setSaving(false);
    }
  };

  const isFiltering = Boolean(filter.search.trim() || filter.status !== "all" || filter.bidangUsaha !== "all" || filter.kabupatenId);

  return <AdminGuard>
    <div className="space-y-8">
      <PageHeader title="Tenant" highlight="Seller" subtitle="Kelola tenant seller, bidang usaha, wilayah, dan status akun." icon={Store} />

      <TenantSellerStatistics data={data} />

      <TenantSellerToolbar filter={filter} businessFields={businessFields} kabupatenOptions={kabupatenOptions} onChange={updateFilter} />

      {loading ? (
        <div className="rounded-3xl border border-slate-200 bg-white/60 p-16 text-center text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">Memuat data tenant seller…</div>
      ) : error ? (
        <div role="alert" className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-200">
          <AlertTriangle size={20} className="mt-0.5 shrink-0" /><div><p className="font-semibold">Daftar tenant seller gagal dimuat</p><p className="mt-1 text-sm">{error}</p><button type="button" onClick={() => void reload()} className="mt-3 text-sm font-semibold underline">Coba lagi</button></div>
        </div>
      ) : data.length === 0 ? (
        <EmptyState variant="dashed" title={isFiltering ? "Tenant Seller Tidak Ditemukan" : "Belum Ada Data Tenant Seller"} description={isFiltering ? "Tidak ada tenant seller yang sesuai dengan filter atau pencarian." : "Belum ada tenant seller yang terdaftar di dalam sistem."} />
      ) : (
        <TenantSellerTable
          data={data}
          onDetail={(tenant) => router.push(`/admin/tenants-seller/${tenant.id}`)}
          onToggle={(tenant) => { setActionError(""); setPendingAction({ type: "toggle", tenant }); }}
          onDelete={(tenant) => { setActionError(""); setPendingAction({ type: "delete", tenant }); }}
        />
      )}

      <BaseModal
        open={Boolean(pendingAction)}
        onClose={() => !saving && setPendingAction(null)}
        title={pendingAction?.type === "delete" ? "Hapus Tenant Seller" : pendingAction?.tenant.is_active === true || pendingAction?.tenant.is_active === 1 ? "Nonaktifkan Tenant" : "Aktifkan Tenant"}
        subtitle={pendingAction?.type === "delete" ? "Tinjau dampak tindakan sebelum melanjutkan." : "Konfirmasi perubahan status tenant."}
        icon={pendingAction?.type === "delete" ? <Trash2 size={18} /> : <Power size={18} />}
        size="sm"
        role="alertdialog"
        closeOnOverlay={!saving}
        closeOnEsc={!saving}
        footer={pendingAction?.type === "delete" ? (
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <ActionButton variant="outline" disabled={saving} onClick={() => setPendingAction(null)} className="w-full sm:w-auto sm:min-w-28">Batal</ActionButton>
            <ActionButton variant="danger" loading={saving} disabled={saving} onClick={confirmDelete} className="w-full sm:w-auto sm:min-w-36">Hapus Permanen</ActionButton>
          </div>
        ) : (
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <ActionButton variant="outline" disabled={saving} onClick={() => setPendingAction(null)} className="w-full sm:w-auto sm:min-w-28">Batal</ActionButton>
            <ActionButton variant="primary" loading={saving} disabled={saving} onClick={confirmToggle} className="w-full sm:w-auto sm:min-w-32">{saving ? "Menyimpan…" : "Ya, Lanjutkan"}</ActionButton>
          </div>
        )}
      >
        {pendingAction?.type === "delete" ? (
          <div className="space-y-2 text-sm leading-6 text-[var(--text-soft)]">
            <p>Tenant <strong className="text-[var(--fg)]">{pendingAction.tenant.nama}</strong> dan seluruh data yang terkait dengan tenant ini akan dihapus permanen. Akun pemilik tetap tersedia sebagai akun Buyer.</p>
            {!pendingAction.tenant.deletion_eligible && <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">Penghapusan lebih awal hanya tersedia pada environment development. Di production, masa retensi tetap berlaku dan penghapusan otomatis akan berjalan setelah tenant memenuhi syarat.</p>}
          </div>
        ) : (
          <p className="text-sm leading-6 text-[var(--text-soft)]">Akun tenant <strong className="text-[var(--fg)]">{pendingAction?.tenant.nama}</strong> akan {pendingAction?.tenant.is_active === true || pendingAction?.tenant.is_active === 1 ? "dinonaktifkan" : "diaktifkan kembali"}.</p>
        )}
        {actionError && <p role="alert" className="mt-3 text-sm text-red-600">{actionError}</p>}
      </BaseModal>
    </div>
  </AdminGuard>;
}
