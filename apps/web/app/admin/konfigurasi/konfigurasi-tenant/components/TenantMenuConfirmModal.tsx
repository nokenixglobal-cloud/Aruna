//===========================================================================
// apps\web\app\admin\konfigurasi\konfigurasi-tenant\components\TenantMenuConfirmModal.tsx
//===========================================================================

"use client";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

// =====================================================
// TYPES
// =====================================================

type TenantMenuConfirmAction =
  | "delete"
  | "save";

type TenantMenuConfirmModalProps = {
  open: boolean;

  onClose: () => void;

  loading: boolean;

  actionType:
    | TenantMenuConfirmAction
    | null;

  onConfirm: () => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function TenantMenuConfirmModal({
  open,
  onClose,

  loading,

  actionType,

  onConfirm,
}: TenantMenuConfirmModalProps) {
  const isDelete =
    actionType === "delete";

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={
        isDelete
          ? "Hapus Menu"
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
              ? "Apakah Anda yakin ingin menghapus menu ini?"
              : "Apakah Anda yakin ingin menyimpan perubahan konfigurasi menu Tenant?"}
          </p>

          {isDelete && (
            <p
              className="
                mt-1
                text-[10px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Menu beserta konfigurasi
              yang terkait akan
              dihapus dari daftar
              menu Tenant.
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
            disabled={
              loading ||
              !actionType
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
