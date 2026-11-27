"use client";

import { useState } from "react";
import { AlertTriangle, Power, Puzzle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import AdminGuard from "../../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CompanyAddonsStatistics from "./CompanyAddonsStatistics";
import CompanyAddonsToolbar from "./CompanyAddonsToolbar";
import CompanyAddonsTable from "./CompanyAddonsTable";
import useCompanyAddons from "../hooks/useCompanyAddons";
import type { CompanyAddon } from "../types/company-addon.types";

type PendingAction = { type: "toggle" | "delete"; addon: CompanyAddon } | null;

export default function CompanyAddonsPage() {
  const router = useRouter();
  const { data, filter, loading, error, updateFilter, reload, setStatus, remove } = useCompanyAddons();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  const confirm = async () => {
    if (!pendingAction) return;
    setSaving(true);
    setActionError("");
    try {
      if (pendingAction.type === "delete") await remove(pendingAction.addon);
      else await setStatus(pendingAction.addon, !pendingAction.addon.is_active);
      setPendingAction(null);
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Perubahan Add-on gagal diproses.");
    } finally {
      setSaving(false);
    }
  };

  const isFiltering = Boolean(filter.search.trim() || filter.status !== "all");
  return <AdminGuard>
    <div className="space-y-8">
      <PageHeader title="Add-on" highlight="Company" subtitle="Pantau paket fitur tambahan yang terpasang pada setiap Company, termasuk biaya, masa aktif, dan statusnya." icon={Puzzle} />
      <CompanyAddonsStatistics data={data} />
      <CompanyAddonsToolbar filter={filter} onChange={updateFilter} />

      {loading ? (
        <div className="rounded-3xl border border-slate-200 bg-white/60 p-16 text-center text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">Memuat pemasangan Add-on…</div>
      ) : error ? (
        <div role="alert" className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-200"><AlertTriangle size={20} className="mt-0.5 shrink-0" /><div><p className="font-semibold">Daftar Add-on Company gagal dimuat</p><p className="mt-1 text-sm">{error}</p><button type="button" onClick={() => void reload()} className="mt-3 text-sm font-semibold underline">Coba lagi</button></div></div>
      ) : data.length === 0 ? (
        <EmptyState variant="dashed" title={isFiltering ? "Pemasangan Tidak Ditemukan" : "Belum Ada Add-on Terpasang"} description={isFiltering ? "Tidak ada pemasangan yang sesuai dengan pencarian atau filter." : "Add-on yang dipilih atau dipasang pada Company akan tercatat di sini."} />
      ) : (
        <CompanyAddonsTable data={data} onDetail={(addon) => router.push(`/admin/company-addons/${addon.id}`)} onToggle={(addon) => { setActionError(""); setPendingAction({ type: "toggle", addon }); }} onDelete={(addon) => { setActionError(""); setPendingAction({ type: "delete", addon }); }} />
      )}

      <BaseModal open={Boolean(pendingAction)} onClose={() => !saving && setPendingAction(null)}
        title={pendingAction?.type === "delete" ? "Hapus Pemasangan Add-on" : pendingAction?.addon.is_active ? "Nonaktifkan Add-on" : "Aktifkan Add-on"}
        subtitle="Tinjau Company dan Add-on sebelum melanjutkan." icon={pendingAction?.type === "delete" ? <Trash2 size={18} /> : <Power size={18} />} size="sm" role="alertdialog" closeOnOverlay={!saving} closeOnEsc={!saving}
        footer={<div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end"><ActionButton variant="outline" disabled={saving} onClick={() => setPendingAction(null)} className="w-full sm:w-auto sm:min-w-28">Batal</ActionButton><ActionButton variant={pendingAction?.type === "delete" ? "danger" : "primary"} loading={saving} disabled={saving} onClick={() => void confirm()} className="w-full sm:w-auto sm:min-w-36">{pendingAction?.type === "delete" ? "Hapus Permanen" : "Ya, Lanjutkan"}</ActionButton></div>}
      >
        {pendingAction?.type === "delete" ? (
          <div className="space-y-2 text-sm leading-6 text-[var(--text-soft)]"><p>Pemasangan <strong className="text-[var(--fg)]">{pendingAction.addon.addon_name}</strong> pada <strong className="text-[var(--fg)]">{pendingAction.addon.company_name}</strong> akan dihapus permanen. Data operasional modul dan master Add-on tidak dihapus.</p>{!pendingAction.addon.deletion_eligible && <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">Penghapusan sebelum masa retensi hanya tersedia di environment development. Production tetap mengikuti masa retensi Add-on.</p>}</div>
        ) : (
          <p className="text-sm leading-6 text-[var(--text-soft)]">Add-on <strong className="text-[var(--fg)]">{pendingAction?.addon.addon_name}</strong> pada Company <strong className="text-[var(--fg)]">{pendingAction?.addon.company_name}</strong> akan {pendingAction?.addon.is_active ? "dinonaktifkan" : "diaktifkan kembali"}. Saat diaktifkan, tanggal aktif dan jatuh tempo langganannya dimulai ulang berdasarkan periode paket.</p>
        )}
        {actionError && <p role="alert" className="mt-3 text-sm text-red-600">{actionError}</p>}
      </BaseModal>
    </div>
  </AdminGuard>;
}
