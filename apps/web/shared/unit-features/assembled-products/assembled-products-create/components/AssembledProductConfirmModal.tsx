//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-create\components\AssembledProductConfirmModal.tsx
//===============================================================================

"use client";

import { Layers, Save } from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";

import {
  formatCurrency,
} from "../utils/assembledProductCreate.utils";

type AssembledProductConfirmModalProps = {
  open: boolean;
  loading: boolean;

  name: string;
  validMaterialCount: number;
  totalPrice: number;

  onClose: () => void;
  onConfirm: () => void;
};

export default function AssembledProductConfirmModal({
  open,
  loading,
  name,
  validMaterialCount,
  totalPrice,
  onClose,
  onConfirm,
}: AssembledProductConfirmModalProps) {
  return (
    <BaseModal
      open={open}
      onClose={() => {
        if (!loading) {
          onClose();
        }
      }}
      title="Konfirmasi Produk Rakitan"
    >
      <div className="space-y-5">
        <div
          className="
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >
          <div
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--brand-primary)]
            "
          >
            <Layers size={17} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[var(--fg)]">
              {name || "Produk Rakitan Baru"}
            </p>

            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
              Produk akan disimpan sebagai template jasa
              produksi.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <ModalSummary
            label="Material"
            value={`${validMaterialCount} item`}
          />

          <ModalSummary
            label="Estimasi Harga"
            value={formatCurrency(totalPrice)}
          />
        </div>

        <p className="text-sm leading-6 text-[var(--text-soft)]">
          Pastikan kategori, jenis produk, satuan output,
          material, dan perhitungan biaya sudah sesuai
          sebelum melanjutkan.
        </p>

        <div className="flex justify-end gap-2 pt-2">
          <ActionButton
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            icon={<Save size={16} />}
            loading={loading}
            onClick={onConfirm}
          >
            Ya, Simpan
          </ActionButton>
        </div>
      </div>
    </BaseModal>
  );
}

function ModalSummary({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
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
      <p
        className="
          text-[11px]
          font-medium
          uppercase
          tracking-[0.08em]
          text-[var(--text-soft)]
        "
      >
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold text-[var(--fg)]">
        {value}
      </p>
    </div>
  );
}