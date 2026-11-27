//===============================================================================================
// apps\web\app\admin\konfigurasi\konfigurasi-bidang-usaha\components\BidangUsahaConfirmModal.tsx
//===============================================================================================

"use client";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  BidangUsahaConfirmAction,
} from "../types/menu.types";

type BidangUsahaConfirmModalProps = {
  open: boolean;
  onClose: () => void;
  loading: boolean;
  actionType: BidangUsahaConfirmAction | null;
  onConfirm: () => void;
};

export default function BidangUsahaConfirmModal({
  open,
  onClose,
  loading,
  actionType,
  onConfirm,
}: BidangUsahaConfirmModalProps) {

  const isDeleteMenu =
    actionType === "delete-menu";

  const isDeleteBidangUsaha =
    actionType === "delete-bidang-usaha";

  const isSave =
    actionType === "save-config";

  const title =
    isDeleteMenu
      ? "Hapus Menu"
      : isDeleteBidangUsaha
        ? "Hapus Bidang Usaha"
        : "Konfirmasi Perubahan";

  const message =
    isDeleteMenu
      ? "Apakah Anda yakin ingin menghapus menu ini?"
      : isDeleteBidangUsaha
        ? "Apakah Anda yakin ingin menghapus konfigurasi Bidang Usaha ini?"
        : "Apakah Anda yakin ingin menyimpan perubahan konfigurasi menu Bidang Usaha?";

  const description =
    isDeleteMenu
      ? "Menu akan dihapus dari konfigurasi Bidang Usaha. Perubahan belum dikirim ke server sampai konfigurasi disimpan."
      : isDeleteBidangUsaha
        ? "Seluruh konfigurasi menu Bidang Usaha ini akan dihapus dari sistem."
        : "Perubahan konfigurasi menu akan disimpan ke server.";

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={title}
    >
      <div className="space-y-4">

        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">

          <p className="text-xs font-semibold text-[var(--fg)]">
            {message}
          </p>

          <p className="mt-1 text-[10px] leading-5 text-[var(--text-soft)]">
            {description}
          </p>

        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--border-soft)] pt-4">

          <ActionButton
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Batal
          </ActionButton>

          <ActionButton
            onClick={onConfirm}
            disabled={loading || !actionType}
          >
            {loading
              ? "Memproses..."
              : isSave
                ? "Simpan"
                : "Hapus"}
          </ActionButton>

        </div>

      </div>
    </BaseModal>
  );
}