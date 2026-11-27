//==================================================================
// apps\web\shared\unit-features\pesanan\components\OrderSendKasirModal.tsx
//==================================================================

"use client";

import {
  CreditCard,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";

//==================================================================
// PROPS
//==================================================================

export type OrderSendKasirModalProps = {
  open: boolean;

  loading: boolean;

  orderNumber?: string | null;

  onClose: () => void;

  onConfirm: () => void;
};

//==================================================================
// COMPONENT
//==================================================================

export default function OrderSendKasirModal({
  open,
  loading,
  orderNumber,
  onClose,
  onConfirm,
}: OrderSendKasirModalProps) {
  return (
    <BaseModal
      open={open}
      title="Kirim ke Kasir"
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* ========================================================
            MESSAGE
        ======================================================== */}

        <div
          className="
            flex
            items-start
            gap-3
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            text-sm
            text-[var(--fg)]
          "
        >
          <CreditCard
            size={20}
            className="
              mt-0.5
              shrink-0
              text-[var(--brand-primary)]
            "
          />

          <div className="space-y-1">
            <div className="font-medium">
              Kirim pesanan ke kasir?
            </div>

            <div
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              {orderNumber
                ? `Order ${orderNumber} akan dipindahkan ke status menunggu pembayaran.`
                : "Pesanan akan dipindahkan ke status menunggu pembayaran."}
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
            onClick={onConfirm}
            disabled={loading}
          >
            {loading
              ? "Mengirim..."
              : "Kirim Sekarang"}
          </ActionButton>
        </div>
      </div>
    </BaseModal>
  );
}