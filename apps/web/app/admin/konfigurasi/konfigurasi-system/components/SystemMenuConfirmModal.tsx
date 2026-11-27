"use client";

import { Save, Trash2 } from "lucide-react";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

export type SystemMenuConfirmation =
  | { type: "save" }
  | { type: "delete"; menuId: string; menuLabel: string };

type Props = {
  open: boolean;
  action: SystemMenuConfirmation | null;
  loading: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
};

export default function SystemMenuConfirmModal({
  open,
  action,
  loading,
  errorMessage,
  onClose,
  onConfirm,
}: Props) {
  const isDelete = action?.type === "delete";

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={isDelete ? "Lepas Menu dari Konfigurasi?" : "Simpan Konfigurasi Menu?"}
      subtitle={isDelete
        ? "Tinjau dampak perubahan sebelum melanjutkan."
        : "Konfigurasi menu ini akan diterapkan pada navigasi System."}
      icon={isDelete ? <Trash2 size={18} /> : <Save size={18} />}
      role="alertdialog"
      closeOnEsc={!loading}
      closeOnOverlay={!loading}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <ActionButton variant="outline" onClick={onClose} disabled={loading}>
            Batal
          </ActionButton>
          <ActionButton
            variant={isDelete ? "danger" : "primary"}
            icon={isDelete ? Trash2 : Save}
            loading={loading}
            disabled={!action || loading}
            onClick={onConfirm}
          >
            {loading ? "Memproses..." : isDelete ? "Lepas Menu" : "Simpan Konfigurasi"}
          </ActionButton>
        </div>
      }
    >
      {errorMessage && (
        <p role="alert" className="mb-3 rounded-xl border border-[var(--danger)]/30 bg-[var(--danger)]/5 px-4 py-3 text-sm text-[var(--danger)]">
          {errorMessage}
        </p>
      )}
      <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
        <p className="text-sm font-semibold text-[var(--fg)]">
          {isDelete
            ? `Lepas “${action.menuLabel}” dari konfigurasi Menu System?`
            : "Lanjutkan menyimpan seluruh perubahan menu System?"}
        </p>
        <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
          {isDelete
            ? "Menu beserta seluruh submenu di bawahnya akan dilepas dari konfigurasi. Perubahan ini belum diterapkan sampai konfigurasi disimpan."
            : "Menu yang ditambahkan atau dilepas akan menjadi konfigurasi navigasi System setelah disimpan."}
        </p>
      </div>
    </BaseModal>
  );
}
