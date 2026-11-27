//===============================================================================
// apps\web\shared\base-features\metode-pembayaran\components\MetodePembayaranConfirmModal.tsx
//===============================================================================

"use client";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type { MetodePembayaran } from "../types/metode-pembayaran.types";

interface MetodePembayaranConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  paymentMethod: MetodePembayaran | null;
  action: "delete" | "toggle" | null;
  loading?: boolean;
}

export default function MetodePembayaranConfirmModal({
  open,
  onClose,
  onConfirm,
  paymentMethod,
  action,
  loading = false,
}: MetodePembayaranConfirmModalProps) {
  if (!paymentMethod || !action) {
    return null;
  }

  const isDelete = action === "delete";
  const isActive = paymentMethod.isActive;

  const title = isDelete
    ? "Konfirmasi Hapus Metode"
    : isActive
      ? "Konfirmasi Nonaktifkan Metode"
      : "Konfirmasi Aktifkan Metode";

  const description = isDelete
    ? "Metode pembayaran berikut akan dihapus dan tidak dapat dikembalikan."
    : isActive
      ? "Metode pembayaran berikut akan dinonaktifkan."
      : "Metode pembayaran berikut akan diaktifkan kembali.";

  const confirmLabel = isDelete
    ? loading
      ? "Menghapus..."
      : "Hapus"
    : loading
      ? isActive
        ? "Menonaktifkan..."
        : "Mengaktifkan..."
      : isActive
        ? "Nonaktifkan"
        : "Aktifkan";

  return (
    <BaseModal
      open={open}
      onClose={() => {
        if (!loading) {
          onClose();
        }
      }}
      title={title}
    >
      <div className="space-y-5">
        <div
          className="
            rounded-2xl
            border
            border-[var(--danger)]/20
            bg-[var(--danger)]/5
            px-4
            py-3
            text-sm
            leading-5
            text-[var(--text-muted)]
          "
        >
          {description}{" "}
          <strong className="text-[var(--fg)]">
            {paymentMethod.name || "-"}
          </strong>
        </div>

        <div
          className="
            flex
            justify-end
            gap-2
            border-t
            border-[var(--border-soft)]
            pt-4
          "
        >
          <ActionButton
            variant="outline"
            disabled={loading}
            onClick={onClose}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant={isDelete ? "danger" : "primary"}
            disabled={loading}
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </ActionButton>
        </div>
      </div>
    </BaseModal>
  );
}

