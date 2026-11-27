//===========================================================================
// apps\web\shared\base-features\supplier\components\SupplierConfirmModal.tsx
//===========================================================================

"use client";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type { Supplier } from "../types/supplier.types";

interface SupplierConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  supplier: Supplier | null;
  loading?: boolean;
}

export default function SupplierConfirmModal({
  open,
  onClose,
  onConfirm,
  supplier,
  loading = false,
}: SupplierConfirmModalProps) {
  if (!supplier) {
    return null;
  }

  return (
    <BaseModal
      open={open}
      onClose={() => {
        if (!loading) {
          onClose();
        }
      }}
      title="Konfirmasi Hapus Supplier"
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
          Data supplier{" "}
          <strong className="text-[var(--fg)]">
            {supplier.name || "-"}
          </strong>{" "}
          akan dihapus dan tidak dapat
          dikembalikan.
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
            variant="danger"
            disabled={loading}
            loading={loading}
            onClick={onConfirm}
          >
            {loading
              ? "Menghapus..."
              : "Hapus"}
          </ActionButton>
        </div>
      </div>
    </BaseModal>
  );
}