// ======================================================
// apps/web/shared/unit-features/brands/components/BrandConfirmModal.tsx
// ======================================================

"use client";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  BrandActionType,
} from "../types/Brands.types";

// =====================================================
// TYPES
// =====================================================

type BrandConfirmModalProps = {
  open: boolean;
  onClose: () => void;

  loading: boolean;

  actionType:
    | BrandActionType
    | null;

  onConfirm: () => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function BrandConfirmModal({
  open,
  onClose,
  loading,
  actionType,

  onConfirm,
}: BrandConfirmModalProps) {
  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={
        actionType ===
        "delete"
          ? "Hapus Brand"
          : "Konfirmasi Perubahan"
      }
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
            {actionType ===
            "delete"
              ? "Apakah Anda yakin ingin menghapus brand ini?"
              : "Apakah Anda yakin ingin mengubah status brand ini?"}
          </p>

          {actionType ===
            "delete" && (
            <p
              className="
                mt-1
                text-[10px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Tindakan ini tidak
              dapat dibatalkan.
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
            onClick={
              onClose
            }
            disabled={
              loading
            }
          >
            Batal
          </ActionButton>

          <ActionButton
            onClick={
              onConfirm
            }
            disabled={
              loading
            }
          >
            {loading
              ? "Memproses..."
              : "Konfirmasi"}
          </ActionButton>
        </div>
      </div>
    </BaseModal>
  );
}