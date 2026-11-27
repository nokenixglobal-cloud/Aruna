//=============================================================================
// apps\web\shared\unit-features\warehouse\components\WarehouseConfirmModal.tsx
//=============================================================================

"use client";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  WarehouseActionType,
} from "../types/Warehouses.types";

// =====================================================
// TYPES
// =====================================================

type WarehouseConfirmModalProps = {
  open: boolean;
  onClose: () => void;

  loading: boolean;

  actionType:
    | WarehouseActionType
    | null;

  warehouseName?: string;

  onConfirm: () => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function WarehouseConfirmModal({
  open,
  onClose,

  loading,

  actionType,

  warehouseName,

  onConfirm,
}: WarehouseConfirmModalProps) {
  const isDelete =
    actionType === "delete";

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={
        isDelete
          ? "Hapus Gudang"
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
            {isDelete
              ? "Apakah Anda yakin ingin menghapus gudang ini?"
              : "Apakah Anda yakin ingin mengubah data gudang ini?"}
          </p>

          {warehouseName && (
            <p
              className="
                mt-2
                text-sm
                font-bold
                text-[var(--fg)]
              "
            >
              {warehouseName}
            </p>
          )}

          {isDelete && (
            <p
              className="
                mt-1
                text-[10px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Tindakan ini tidak dapat
              dibatalkan.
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
            variant={
              isDelete
                ? "danger"
                : "primary"
            }
            onClick={onConfirm}
            disabled={loading}
            loading={loading}
          >
            {loading
              ? "Memproses..."
              : isDelete
                ? "Hapus Gudang"
                : "Konfirmasi"}
          </ActionButton>
        </div>
      </div>
    </BaseModal>
  );
}