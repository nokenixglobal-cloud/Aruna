//====================================================================================================
//apps\web\app\dashboard\(company)\keuangan\pengaturan\limit-approval\components\LimitApprovalPage.tsx
//====================================================================================================
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  LucideMailMinus,
  Plus,
  ShieldCheck,
} from "lucide-react";

import { useDashboard } from "@/app/dashboard/_core";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import BaseModal from "@/components/modals/BaseModal";

import LimitApprovalForm from "./LimitApprovalForm";
import LimitApprovalRow from "./LimitApprovalRow";
import useLimitApproval from "../hooks/useLimitApproval";

export default function LimitApprovalPage() {
  const router = useRouter();
  const { user } = useDashboard();
  const [actionError, setActionError] = useState<string | null>(null);

  const companyId =
    user?.company_id ??
    user?.company_uuid ??
    user?.company?.company_uuid ??
    null;

  const approval = useLimitApproval(companyId ?? undefined);

  const isEmpty =
    !approval.loading &&
    !approval.loadError &&
    approval.limits.length === 0;

  const handleConfirmAction = async () => {
    setActionError(null);
    try {
      await approval.confirmAction();
    } catch (error) {
      console.error("LIMIT APPROVAL ACTION FAILED", error);
      setActionError(
        error instanceof Error
          ? error.message
          : "Aksi gagal diproses. Coba lagi.",
      );
    }
  };

  const closeActionModal = () => {
    setActionError(null);
    approval.closeActionModal();
  };

  const addDescription = approval.loadingRoles
    ? "Memuat daftar jabatan perusahaan..."
    : approval.rolesError
      ? "Daftar jabatan belum tersedia. Muat ulang daftar jabatan untuk melanjutkan."
      : approval.roles.length === 0
        ? "Tambahkan jabatan perusahaan terlebih dahulu untuk mengatur limit approval."
      : "Tentukan batas nominal Pengeluaran untuk setiap jabatan approver.";

  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <PageHeader
        title="Limit Approval Pengeluaran"
        subtitle="Atur jabatan approver Pengeluaran berdasarkan batas nominal."
        icon={<LucideMailMinus size={24} />}
        className="mt-6"
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      <div className="flex items-end justify-between gap-4 px-1">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--fg)]">Daftar Limit Approval</p>
          <p className="mt-0.5 text-[10px] text-[var(--text-soft)]">
            {approval.loading
              ? "Memuat data..."
              : `${approval.limits.length} limit terdaftar`}
          </p>
        </div>
      </div>

      {approval.loadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 px-4 py-3"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--danger)]">
              Limit approval gagal dimuat
            </p>
            <p className="mt-1 break-words text-[11px] text-[var(--text-soft)]">
              {approval.loadError}
            </p>
          </div>
          <ActionButton
            variant="outline"
            disabled={approval.loading}
            loading={approval.loading}
            onClick={() => void approval.load()}
          >
            Coba lagi
          </ActionButton>
        </div>
      )}

      {approval.rolesError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 px-4 py-3"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--danger)]">
              Daftar jabatan gagal dimuat
            </p>
            <p className="mt-1 break-words text-[11px] text-[var(--text-soft)]">
              {approval.rolesError}
            </p>
          </div>
          <ActionButton
            variant="outline"
            disabled={approval.loadingRoles}
            loading={approval.loadingRoles}
            onClick={() => void approval.loadRoles()}
          >
            Muat ulang
          </ActionButton>
        </div>
      )}

      {approval.loading ? (
        <GlassCard className="flex min-h-[150px] items-center justify-center gap-3 p-8">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--border-soft)] border-t-[var(--primary)]" />
          <span className="text-sm text-[var(--text-soft)]">
            Memuat limit approval...
          </span>
        </GlassCard>
      ) : approval.loadError && approval.limits.length === 0 ? null : isEmpty ? (
        <EmptyState
          title="Belum ada limit approval Pengeluaran"
          description="Tambahkan batas nominal pada jabatan yang akan menyetujui Pengeluaran."
          icon={<ShieldCheck size={44} strokeWidth={1.5} />}
          variant="compact"
        />
      ) : (
        <div className="space-y-3">
          {approval.limits.map((limit, index) => (
            <LimitApprovalRow
              key={limit.id}
              limit={limit}
              index={index}
              onToggle={(item) =>
                approval.toggleLimit(item.id, !item.isActive)
              }
              onDelete={(item) => approval.deleteLimit(item.id)}
            />
          ))}
        </div>
      )}

      <StickyActionCard
        icon={<ShieldCheck size={19} />}
        title="Pengaturan Limit Approval"
        description={addDescription}
        action={
          <ActionButton
            variant="primary"
            icon={Plus}
            onClick={approval.openCreate}
            disabled={
              approval.loadingRoles ||
              approval.roles.length === 0 ||
              Boolean(approval.rolesError)
            }
          >
            Tambah Limit
          </ActionButton>
        }
      />

      <LimitApprovalForm
        open={approval.openForm}
        form={approval.form}
        roles={approval.roles}
        loading={approval.saving}
        loadingRoles={approval.loadingRoles}
        rolesError={approval.rolesError}
        onRetryRoles={() => {
          void approval.loadRoles();
        }}
        onChange={approval.updateField}
        onSubmit={approval.submit}
        onClose={approval.closeForm}
      />

      <BaseModal
        open={approval.openActionModal}
        onClose={closeActionModal}
        title={
          approval.actionTarget?.action === "delete"
            ? "Hapus Limit Approval?"
            : "Konfirmasi Perubahan Limit"
        }
        subtitle="Periksa kembali tindakan sebelum melanjutkan."
        icon={<ShieldCheck size={20} />}
        closeOnOverlay={!approval.saving}
        closeOnEsc={!approval.saving}
        size="sm"
        role="alertdialog"
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--warning)]/25 bg-[var(--warning)]/10 px-4 py-3">
            <p className="text-xs font-semibold text-[var(--warning)]">
              {approval.actionTarget?.action === "delete"
                ? "Data akan dihapus"
                : "Status limit akan diperbarui"}
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[var(--text-soft)]">
              {approval.actionTarget?.action === "delete"
                ? "Limit approval ini akan dihapus dan tidak dapat dipulihkan."
                : `Limit approval akan ${approval.actionTarget?.nextStatus ? "diaktifkan" : "dinonaktifkan"}.`}
            </p>
          </div>

          {actionError && (
            <p
              role="alert"
              className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 px-3 py-2 text-xs text-[var(--danger)]"
            >
              {actionError}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-[var(--border-soft)] pt-4">
            <ActionButton
              variant="outline"
              onClick={closeActionModal}
              disabled={approval.saving}
            >
              Batal
            </ActionButton>
            <ActionButton
              variant={
                approval.actionTarget?.action === "delete"
                  ? "destructive"
                  : "primary"
              }
              onClick={handleConfirmAction}
              disabled={approval.saving || !approval.actionTarget}
              loading={approval.saving}
            >
              {approval.actionTarget?.action === "delete"
                ? "Ya, Hapus"
                : "Ya, lanjutkan"}
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
