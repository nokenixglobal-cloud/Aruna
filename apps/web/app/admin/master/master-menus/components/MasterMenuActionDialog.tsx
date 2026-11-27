"use client";

import type { ReactNode } from "react";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

type MasterMenuActionDialogProps = {
  open: boolean;
  title: string;
  description: string;
  icon: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  error?: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function MasterMenuActionDialog({
  open,
  title,
  description,
  icon,
  confirmLabel = "Konfirmasi",
  danger = false,
  loading = false,
  error = false,
  onClose,
  onConfirm,
}: MasterMenuActionDialogProps) {
  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={title}
      subtitle={error ? "Perubahan belum berhasil diterapkan." : "Periksa kembali tindakan ini sebelum dilanjutkan."}
      icon={icon}
      size="sm"
      role="alertdialog"
      closeOnOverlay={!loading}
      closeOnEsc={!loading}
      footer={(
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {!error && (
            <ActionButton variant="outline" onClick={onClose} disabled={loading} className="w-full sm:w-auto sm:min-w-28">
              Batal
            </ActionButton>
          )}
          <ActionButton
            variant={danger && !error ? "danger" : "primary"}
            onClick={onConfirm}
            loading={loading}
            disabled={loading}
            className="w-full sm:w-auto sm:min-w-32"
          >
            {error ? "Tutup" : loading ? "Memproses..." : confirmLabel}
          </ActionButton>
        </div>
      )}
    >
      <div>
        <p className="text-sm leading-6 text-[var(--text-soft)]">{description}</p>
      </div>
    </BaseModal>
  );
}
