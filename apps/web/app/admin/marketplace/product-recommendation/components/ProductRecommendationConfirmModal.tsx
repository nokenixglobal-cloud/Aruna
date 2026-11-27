// ======================================================
// apps\web\app\admin\marketplace\product-recommendation\components\ProductRecommendationConfirmModal.tsx
// ======================================================

"use client";

import {
  AlertTriangle,
  Power,
  Trash2,
} from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  ProductRecommendationActionType,
} from "../types/ProductRecommendation.types";

// =====================================================
// TYPES
// =====================================================

type ProductRecommendationConfirmModalProps = {
  open: boolean;
  onClose: () => void;

  loading: boolean;

  actionType:
    | ProductRecommendationActionType
    | null;

  onConfirm: () => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductRecommendationConfirmModal({
  open,
  onClose,
  loading,
  actionType,
  onConfirm,
}: ProductRecommendationConfirmModalProps) {
  const isDelete =
    actionType === "delete";

  const isToggle =
    actionType === "toggle";

  if (!actionType) {
    return null;
  }

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={
        isDelete
          ? "Hapus Pengaturan"
          : "Konfirmasi Perubahan"
      }
    >
      <div className="space-y-4">

        {/* =================================================
            ICON
        ================================================= */}

        <div
          className="
            flex
            items-center
            justify-center
          "
        >
          <div
            className={`
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-2xl
              ${
                isDelete
                  ? "bg-red-500/10 text-red-500"
                  : "bg-[var(--brand-primary-soft)] text-[var(--primary)]"
              }
            `}
          >
            {isDelete ? (
              <Trash2
                size={21}
                strokeWidth={1.8}
              />
            ) : isToggle ? (
              <Power
                size={21}
                strokeWidth={1.8}
              />
            ) : (
              <AlertTriangle
                size={21}
                strokeWidth={1.8}
              />
            )}
          </div>
        </div>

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
            text-center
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
              ? "Apakah Anda yakin ingin menghapus pengaturan rekomendasi ini?"
              : "Apakah Anda yakin ingin mengubah status pengaturan rekomendasi ini?"}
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
              Pengaturan beserta item
              rekomendasinya akan dihapus.
              Tindakan ini tidak dapat
              dibatalkan.
            </p>
          )}

          {isToggle && (
            <p
              className="
                mt-1
                text-[10px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Status pengaturan akan
              diubah dan berlaku pada
              marketplace.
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
