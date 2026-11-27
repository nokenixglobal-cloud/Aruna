// ======================================================
// apps/web/shared/unit-features/brands/components/BrandForm.tsx
// ======================================================

"use client";

import {
  Building2,
  FileText,
  Hash,
  Tags,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import Drawer from "@/components/Drawer";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

import type {
  BrandsMode,
} from "../types/Brands.types";

import {
  useTheme,
} from "@/components/ui/theme/ThemeProvider";

// =====================================================
// TYPES
// =====================================================

type BrandFormProps = {
  open: boolean;
  onClose: () => void;

  mode: BrandsMode;

  loading: boolean;

  editId: string | null;

  nama: string;
  kode: string;
  description: string;

  onNamaChange: (
    value: string,
  ) => void;

  onKodeChange: (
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

export default function BrandForm({
  open,
  onClose,

  mode,

  loading,

  editId,

  nama,
  kode,
  description,

  onNamaChange,
  onKodeChange,
  onDescriptionChange,

  onSave,

  tenantId,
  unitUuid,
}: BrandFormProps) {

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
          ? "Edit Brand"
          : "Tambah Brand"
      }

      description={
        isSystem
          ? "Kelola master brand."
          : isTenant
            ? "Konfigurasi brand untuk tenant."
            : "Konfigurasi brand untuk company unit."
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
      //
      // Sama seperti CashAccountsPage:
      //
      // Tutup    = flex-1
      // Simpan   = flex-1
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
              : "Simpan Brand"}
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
            <Tags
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
                ? "Perbarui Brand"
                : "Brand Baru"}
            </p>

            <p
              className="
                mt-0.5
                text-[11px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Contoh brand:
              Samsung, Apple,
              Unilever, Nestlé,
              dan lainnya.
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
            placeholder="Contoh: Samsung, Apple, Unilever"
            iconLeft={
              <Building2
                size={17}
              />
            }
            required
            onChange={
              onNamaChange
            }
          />

          {/* ==============================================
              KODE
          ============================================== */}

          <TextInput
            label="Kode"
            value={kode}
            placeholder="Contoh: SAM, APP, UNI"
            iconLeft={
              <Hash
                size={17}
              />
            }
            onChange={
              onKodeChange
            }
          />

          {/* ==============================================
              KETERANGAN
          ============================================== */}

          <TextAreaInput
            label="Keterangan"
            value={description}
            placeholder="Contoh: Brand elektronik premium"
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
