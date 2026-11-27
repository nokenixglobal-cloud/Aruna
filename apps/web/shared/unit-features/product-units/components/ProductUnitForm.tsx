// ======================================================
// apps/web/shared/unit-features/product-units/components/ProductUnitForm.tsx
// ======================================================

"use client";

import {
  FileText,
  Hash,
  Ruler,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import Drawer from "@/components/Drawer";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

import type {
  ProductUnitsMode,
} from "../types/ProductUnits.types";

import {
  useTheme,
} from "@/components/ui/theme/ThemeProvider";

// =====================================================
// TYPES
// =====================================================

type ProductUnitFormProps = {
  open: boolean;
  onClose: () => void;

  mode: ProductUnitsMode;

  loading: boolean;

  editId: string | null;

  nama: string;
  simbol: string;
  description: string;

  onNamaChange: (
    value: string,
  ) => void;

  onSimbolChange: (
    value: string,
  ) => void;

  onDescriptionChange: (
    value: string,
  ) => void;

  onSave: () => void;

  tenantId?: string;
  unitUuid?: string;
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductUnitForm({
  open,
  onClose,

  mode,

  loading,

  editId,

  nama,
  simbol,
  description,

  onNamaChange,
  onSimbolChange,
  onDescriptionChange,

  onSave,

  tenantId,
  unitUuid,
}: ProductUnitFormProps) {

  const { palette } =
    useTheme();

  // ===================================================
  // MODE
  // ===================================================

  const isSystem =
    mode === "SYSTEM";

  const isTenant =
    mode === "TENANT";

  const isUnit =
    mode === "UNIT";

  // ===================================================
  // DISABLED
  // ===================================================

  const disabled =
    loading ||
    !nama.trim() ||
    (isTenant &&
      !tenantId) ||
    (isUnit &&
      !unitUuid);

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <Drawer
      open={open}
      onClose={onClose}

      title={
        editId
          ? "Edit Satuan Produk"
          : "Tambah Satuan Produk"
      }

      description={
        isSystem
          ? "Kelola master satuan produk."
          : isTenant
            ? "Konfigurasi satuan produk untuk tenant."
            : "Konfigurasi satuan produk untuk company unit."
      }

      size="md"

      closeOnOverlayClick={
        !loading
      }

      closeOnEscape={
        !loading
      }

      contentClassName="
        px-4
        pb-6
        pt-4
        sm:px-5
      "

      // =================================================
      // FOOTER
      // =================================================

      footer={
        <div
          className="
            flex
            gap-2
          "
        >

          {/* ============================================
              TUTUP
          ============================================ */}

          <ActionButton
            variant="outline"
            className="
              flex-1
              justify-center
            "
            disabled={
              loading
            }
            onClick={
              onClose
            }
          >
            Tutup
          </ActionButton>

          {/* ============================================
              SIMPAN
          ============================================ */}

          <ActionButton
            variant="primary"
            className="
              flex-1
              justify-center
            "
            loading={
              loading
            }
            disabled={
              disabled
            }
            onClick={
              onSave
            }
          >
            {editId
              ? "Simpan Perubahan"
              : "Simpan Satuan"}
          </ActionButton>

        </div>
      }
    >

      <div
        className="
          space-y-5
        "
      >

        {/* =================================================
            FORM HEADER
        ================================================= */}

        <div
          className="
            flex
            items-center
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
              h-11
              w-11
              shrink-0
              items-center
              justify-center
              rounded-2xl
              text-white
              shadow-lg
            "
            style={{
              background:
                `linear-gradient(
                  135deg,
                  ${palette.primary},
                  ${palette.secondary}
                )`,
            }}
          >
            <Ruler
              size={19}
            />
          </div>

          <div
            className="
              min-w-0
            "
          >

            <p
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              {editId
                ? "Perbarui Satuan Produk"
                : "Satuan Produk Baru"}
            </p>

            <p
              className="
                mt-0.5
                text-[11px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Contoh satuan:
              Kg, Pcs, Meter,
              Liter, Box, dan
              lainnya.
            </p>

          </div>

        </div>

        {/* =================================================
            FORM FIELDS
        ================================================= */}

        <div
          className="
            space-y-5
          "
        >

          {/* ==============================================
              NAMA
          ============================================== */}

          <TextInput
            label="Nama"
            value={nama}
            placeholder="Contoh: Kilogram, Pieces, Meter"
            iconLeft={
              <Ruler
                size={17}
              />
            }
            required
            onChange={(
              value,
            ) =>
              onNamaChange(
                String(value),
              )
            }
          />

          {/* ==============================================
              SIMBOL
          ============================================== */}

          <TextInput
            label="Simbol"
            value={simbol}
            placeholder="Contoh: Kg, Pcs, M"
            iconLeft={
              <Hash
                size={17}
              />
            }
            onChange={(
              value,
            ) =>
              onSimbolChange(
                String(value),
              )
            }
          />

          {/* ==============================================
              KETERANGAN
          ============================================== */}

          <TextAreaInput
            label="Keterangan"
            value={description}
            placeholder="Contoh: Satuan berat untuk produk"
            iconLeft={
              <FileText
                size={17}
              />
            }
            rows={3}
            onChange={
              onDescriptionChange
            }
          />

        </div>

      </div>

    </Drawer>
  );
}
