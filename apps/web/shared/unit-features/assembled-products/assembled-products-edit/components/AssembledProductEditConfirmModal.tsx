//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-edit\components\AssembledProductEditConfirmModal.tsx
//===============================================================================

"use client";

import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Layers,
  Save,
} from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

import {
  formatCurrency,
} from "../utils/assembledProductEdit.utils";

/* ============================================================
   PROPS
============================================================ */

type AssembledProductEditConfirmModalProps = {
  open: boolean;
  loading?: boolean;

  name: string;
  validMaterialCount: number;
  totalPrice: number;

  onClose: () => void;
  onConfirm: () => void;
};

/* ============================================================
   MODAL
============================================================ */

export default function AssembledProductEditConfirmModal({
  open,
  loading = false,
  name,
  validMaterialCount,
  totalPrice,
  onClose,
  onConfirm,
}: AssembledProductEditConfirmModalProps) {
  return (
    <BaseModal
      open={open}
      title="Simpan Perubahan?"
      subtitle="Pastikan perubahan produk rakitan sudah benar sebelum disimpan."
      onClose={() => {
        if (!loading) {
          onClose();
        }
      }}
    >
      <div className="space-y-4">
        {/* ==================================================
            SUMMARY
        ================================================== */}

        <div
          className="
            space-y-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >
          <SummaryRow
            icon={<Layers size={17} />}
            label="Produk"
            value={
              name.trim() ||
              "Belum diisi"
            }
          />

          <SummaryRow
            icon={<Boxes size={17} />}
            label="Material"
            value={`${validMaterialCount} item`}
          />

          <SummaryRow
            icon={
              <CheckCircle2 size={17} />
            }
            label="Estimasi Harga"
            value={formatCurrency(
              totalPrice,
            )}
          />
        </div>

        {/* ==================================================
            WARNING
        ================================================== */}

        <div
          className="
            flex
            gap-3
            rounded-2xl
            border
            border-amber-500/20
            bg-amber-500/10
            p-4
          "
        >
          <AlertTriangle
            size={18}
            className="
              mt-0.5
              shrink-0
              text-amber-500
            "
          />

          <p
            className="
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
          >
            Perubahan akan disimpan ke data
            produk rakitan yang sedang diedit.
          </p>
        </div>

        {/* ==================================================
            ACTION
        ================================================== */}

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
            variant="primary"
            icon={Save}
            onClick={onConfirm}
            disabled={loading}
            loading={loading}
          >
            Simpan Perubahan
          </ActionButton>
        </div>
      </div>
    </BaseModal>
  );
}

/* ============================================================
   SUMMARY ROW
============================================================ */

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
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
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className="
            text-[10px]
            font-medium
            uppercase
            tracking-[0.08em]
            text-[var(--text-soft)]
          "
        >
          {label}
        </p>

        <p
          className="
            mt-0.5
            truncate
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          {value}
        </p>
      </div>
    </div>
  );
}