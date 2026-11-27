// ======================================================
// apps/web/shared/unit-features/product-configuration/components/ProductTypeForm.tsx
// ======================================================

"use client";

import {
  FileText,
  Hash,
  Package,
} from "lucide-react";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import { ICON_OPTIONS } from "@/constants/icons";
import ActionButton from "@/components/ui/buttons/ActionButton";
import Drawer from "@/components/Drawer";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

import { useTheme } from "@/components/ui/theme/ThemeProvider";

import type {
  ProductConfigurationMode,
  ProductTypeFormData,
} from "../types/ProductConfiguration.types";

// =====================================================
// TYPES
// =====================================================

type ProductTypeFormProps = {
  open: boolean;

  onClose: () => void;

  mode: ProductConfigurationMode;

  loading: boolean;

  editId: string | null;

  categoryName?: string;

  data: ProductTypeFormData;

  onChange: (
    field: keyof ProductTypeFormData,
    value: string,
  ) => void;

  onSave: () => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductTypeForm({
  open,
  onClose,
  mode,
  loading,
  editId,
  categoryName,
  data,
  onChange,
  onSave,
}: ProductTypeFormProps) {
  const { palette } = useTheme();

  const isSystem = mode === "SYSTEM";
  const isTenant = mode === "TENANT";
  const isUnit = mode === "UNIT";

  const disabled =
    loading ||
    !data.name.trim();

  const description = isSystem
    ? "Kelola jenis produk dalam master produk."
    : isTenant
      ? "Kelola jenis produk untuk tenant."
      : isUnit
        ? "Kelola jenis produk untuk company unit."
        : "Kelola jenis produk.";

  const headerDescription = isSystem
    ? "Tambahkan jenis produk ke dalam kategori master."
    : isTenant
      ? "Tambahkan jenis produk custom untuk tenant."
      : "Tambahkan jenis produk custom untuk company unit.";

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        editId
          ? "Edit Jenis Produk"
          : "Tambah Jenis Produk"
      }
      description={description}
      size="md"
      closeOnOverlayClick={!loading}
      closeOnEscape={!loading}
      contentClassName="
        px-4
        pb-6
        pt-4
        sm:px-5
      "
      footer={
        <div className="flex gap-2">
          <ActionButton
            variant="outline"
            className="
              flex-1
              justify-center
            "
            disabled={loading}
            onClick={onClose}
          >
            Tutup
          </ActionButton>

          <ActionButton
            variant="primary"
            className="
              flex-1
              justify-center
            "
            loading={loading}
            disabled={disabled}
            onClick={onSave}
          >
            {editId
              ? "Simpan Perubahan"
              : "Simpan Jenis"}
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-5">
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
            <Package size={19} />
          </div>

          <div className="min-w-0">
            <p
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              {editId
                ? "Perbarui Jenis Produk"
                : "Jenis Produk Baru"}
            </p>

            <p
              className="
                mt-0.5
                text-[11px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              {headerDescription}
            </p>
          </div>
        </div>

        {/* =================================================
            CATEGORY CONTEXT
        ================================================= */}

        {categoryName && (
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
                text-[9px]
                font-semibold
                uppercase
                tracking-wider
                text-[var(--text-soft)]
              "
            >
              Kategori Produk
            </p>

            <p
              className="
                mt-1
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              {categoryName}
            </p>
          </div>
        )}

        {/* =================================================
            FORM FIELDS
        ================================================= */}

        <div className="space-y-5">
          {/* KODE */}

          <TextInput
            label="Kode"
            value={data.code}
            placeholder="Contoh: RETAIL, WHOLESALE, SERVICE"
            iconLeft={
              <Hash size={17} />
            }
            onChange={(value) =>
              onChange(
                "code",
                String(value),
              )
            }
          />

          {/* NAMA */}

          <TextInput
            label="Nama Jenis"
            value={data.name}
            placeholder="Contoh: Retail, Grosir, Jasa"
            iconLeft={
              <Package size={17} />
            }
            required
            onChange={(value) =>
              onChange(
                "name",
                String(value),
              )
            }
          />
          <SearchableSelect
            label="Icon"
            placeholder="Pilih icon jenis produk"
            searchPlaceholder="Cari icon..."
            emptyMessage="Icon tidak ditemukan"
            options={ICON_OPTIONS}
            value={data.icon ?? ""}
            onChange={(value) =>
              onChange("icon", value)
            }
            icon={<Package size={17} />}
          />


          {/* KETERANGAN */}

          <TextAreaInput
            label="Keterangan"
            value={data.description}
            placeholder={
              isSystem
                ? "Contoh: Jenis produk untuk penjualan retail"
                : "Contoh: Jenis produk custom untuk konfigurasi"
            }
            iconLeft={
              <FileText size={17} />
            }
            rows={3}
            onChange={(value) =>
              onChange(
                "description",
                value,
              )
            }
          />
        </div>
      </div>
    </Drawer>
  );
}
