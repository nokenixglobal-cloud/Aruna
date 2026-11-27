//======================================================
// apps\web\shared\base-features\ownership\components\OwnershipDeleteModal.tsx
//======================================================

"use client";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  OwnershipDeleteModalProps,
} from "../types/ownership.types";

export default function OwnershipDeleteModal({
  open,
  loading = false,
  onClose,
  onConfirm,
}: OwnershipDeleteModalProps) {

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="Hapus Data"
    >

      <div className="space-y-5">

        <p
          className="
            text-sm
            leading-6
            text-[var(--text-soft)]
          "
        >
          Yakin ingin menghapus
          data kepemilikan ini?
          Data yang sudah dihapus
          tidak dapat dikembalikan.
        </p>

        <div
          className="
            flex
            justify-end
            gap-3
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
            loading={loading}
          >
            Hapus
          </ActionButton>

        </div>

      </div>

    </BaseModal>
  );
}