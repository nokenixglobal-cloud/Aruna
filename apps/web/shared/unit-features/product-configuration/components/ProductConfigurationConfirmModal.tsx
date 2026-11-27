// ======================================================
// apps/web/shared/unit-features/product-configuration/components/ProductConfigurationConfirmModal.tsx
// ======================================================

"use client";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  ProductConfigurationActionType,
} from "../types/ProductConfiguration.types";

// =====================================================
// TYPES
// =====================================================

type ProductConfigurationConfirmModalProps = {
  open: boolean;

  onClose: () => void;

  loading: boolean;

  actionType:
    | ProductConfigurationActionType
    | null;

  targetName?: string;

  onConfirm: () => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductConfigurationConfirmModal({
  open,
  onClose,
  loading,
  actionType,
  targetName,
  onConfirm,
}: ProductConfigurationConfirmModalProps) {
  const isDelete =
    actionType === "delete";

  const isToggle =
    actionType === "toggle";

  const title =
    isDelete
      ? "Hapus Konfigurasi"
      : isToggle
        ? "Konfirmasi Status"
        : "Konfirmasi Perubahan";

  const message =
    isDelete
      ? "Apakah Anda yakin ingin menghapus item ini?"
      : isToggle
        ? "Apakah Anda yakin ingin mengubah status item ini?"
        : "Apakah Anda yakin ingin melanjutkan perubahan ini?";

  const description =
    isDelete
      ? "Item akan dihapus dari konfigurasi aktif. Pastikan item tersebut memang tidak lagi diperlukan."
      : isToggle
        ? "Perubahan status akan memengaruhi ketersediaan item dalam konfigurasi."
        : undefined;

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={title}
    >
      <div className="space-y-4">

        {/* =================================================
            MESSAGE
        ================================================= */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >
          <p
            className="
              text-xs
              font-semibold
              text-[var(--fg)]
            "
          >
            {message}
          </p>

          {targetName && (
            <p
              className="
                mt-2
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-3
                py-2
                text-[11px]
                font-semibold
                text-[var(--primary)]
              "
            >
              {targetName}
            </p>
          )}

          {description && (
            <p
              className="
                mt-2
                text-[10px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              {description}
            </p>
          )}
        </div>

        {/* =================================================
            ACTIONS
        ================================================= */}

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
            onClick={onClose}
            disabled={loading}
          >
            Batal
          </ActionButton>

          <ActionButton
            onClick={onConfirm}
            disabled={loading}
            loading={loading}
          >
            {loading
              ? "Memproses..."
              : isDelete
                ? "Hapus"
                : "Konfirmasi"}
          </ActionButton>
        </div>
      </div>
    </BaseModal>
  );
}