//==================================================================
// apps\web\shared\unit-features\pesanan\components\OrderConfirmModal.tsx
//==================================================================

"use client";

import {
  AlertTriangle,
  Trash2,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";

//==================================================================
// PROPS
//==================================================================

export type OrderConfirmModalProps = {
  open: boolean;

  loading: boolean;

  orderNumber?: string | null;

  onClose: () => void;

  onConfirm: () => void;
};

//==================================================================
// COMPONENT
//==================================================================

export default function OrderConfirmModal({
  open,
  loading,
  orderNumber,
  onClose,
  onConfirm,
}: OrderConfirmModalProps) {
  return (
    <BaseModal
      open={open}
      title="Konfirmasi Hapus Order"
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* ========================================================
            WARNING
        ======================================================== */}

        <div
          className="
            flex
            items-start
            gap-3
            rounded-xl
            border
            border-red-500/20
            bg-red-500/5
            p-4
          "
        >
          <AlertTriangle
            size={20}
            className="
              mt-0.5
              shrink-0
              text-red-500
            "
          />

          <div className="space-y-1">
            <div
              className="
                text-sm
                font-semibold
                text-red-500
              "
            >
              Hapus pesanan?
            </div>

            <div
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              {orderNumber
                ? `Order ${orderNumber} akan dihapus beserta item pesanan yang terkait.`
                : "Pesanan akan dihapus beserta item pesanan yang terkait."}
            </div>
          </div>
        </div>

        {/* ========================================================
            ACTION
        ======================================================== */}

        <div
          className="
            flex
            justify-end
            gap-2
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
            variant="destructive"
            onClick={onConfirm}
            disabled={loading}
          >
            <Trash2 size={16} />

            {loading
              ? "Menghapus..."
              : "Hapus Order"}
          </ActionButton>
        </div>
      </div>
    </BaseModal>
  );
}