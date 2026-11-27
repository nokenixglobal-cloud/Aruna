//=====================================================================================
// apps\web\shared\base-features\cash-accounts\components\CashAccountsConfirmModal.tsx
//=====================================================================================

"use client";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type { CashAccount } from "../types/cash-account.types";

/* =====================================================
   PROPS
===================================================== */

interface CashAccountsConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  account: CashAccount | null;
  action: "delete" | "toggle" | null;
  loading?: boolean;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function CashAccountsConfirmModal({
  open,
  onClose,
  onConfirm,
  account,
  action,
  loading = false,
}: CashAccountsConfirmModalProps) {
  if (!account || !action) {
    return null;
  }

  const isDelete =
    action === "delete";

  const isActive =
    account.isActive;

  const title = isDelete
    ? "Konfirmasi Hapus Akun"
    : isActive
      ? "Konfirmasi Nonaktifkan Akun"
      : "Konfirmasi Aktifkan Akun";

  const description = isDelete
    ? "Akun kas atau rekening berikut akan dihapus dan tidak dapat dikembalikan."
    : isActive
      ? "Akun kas atau rekening berikut akan dinonaktifkan dan tidak dapat digunakan untuk transaksi aktif."
      : "Akun kas atau rekening berikut akan diaktifkan kembali dan dapat digunakan untuk transaksi.";

  const confirmLabel = isDelete
    ? loading
      ? "Menghapus..."
      : "Hapus Akun"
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
        {/* =================================================
            CONFIRMATION MESSAGE
        ================================================= */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--danger)]/20
            bg-[var(--danger)]/5
            px-4
            py-3
            text-sm
            leading-6
            text-[var(--text-muted)]
          "
        >
          {description}{" "}

          <strong className="text-[var(--fg)]">
            {account.accountName || "-"}
          </strong>
        </div>

        {/* =================================================
            ACCOUNT INFO
        ================================================= */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-4
            py-3
          "
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p
                className="
                  truncate
                  text-sm
                  font-medium
                  text-[var(--fg)]
                "
              >
                {account.accountName || "-"}
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  text-[var(--text-muted)]
                "
              >
                {account.accountCode || "-"}
              </p>
            </div>

            <span
              className="
                shrink-0
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                px-2.5
                py-1
                text-[11px]
                font-medium
                text-[var(--text-muted)]
              "
            >
              {account.accountType}
            </span>
          </div>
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
            disabled={loading}
            onClick={onClose}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant={
              isDelete
                ? "danger"
                : "primary"
            }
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

