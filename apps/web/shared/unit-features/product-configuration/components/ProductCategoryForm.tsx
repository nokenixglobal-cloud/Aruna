// ======================================================
// apps/web/shared/unit-features/product-configuration/components/ProductCategoryForm.tsx
// ======================================================

"use client";

import {
  FileText,
  Hash,
  Tags,
} from "lucide-react";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import { ICON_OPTIONS } from "@/constants/icons";
import ActionButton from "@/components/ui/buttons/ActionButton";
import Drawer from "@/components/Drawer";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

import { useTheme } from "@/components/ui/theme/ThemeProvider";

import type {
  ProductCategoryFormData,
  ProductConfigurationMode,
} from "../types/ProductConfiguration.types";

// =====================================================
// TYPES
// =====================================================

type ProductCategoryFormProps = {
  open: boolean;
  onClose: () => void;

  loading: boolean;

  editId: string | null;

  mode: ProductConfigurationMode;

  data: ProductCategoryFormData;

  onChange: (
    field: keyof ProductCategoryFormData,
    value: string,
  ) => void;

  onSave: () => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductCategoryForm({
  open,
  onClose,
  loading,
  editId,
  mode,
  data,
  onChange,
  onSave,
}: ProductCategoryFormProps) {
  const { palette } = useTheme();

  const isSystem = mode === "SYSTEM";
  const isTenant = mode === "TENANT";
  const isUnit = mode === "UNIT";

  const disabled =
    loading ||
    !data.name.trim();

  const scopeDescription = isSystem
    ? "Kelola kategori produk master sistem."
    : isTenant
      ? "Kelola kategori produk untuk tenant."
      : isUnit
        ? "Kelola kategori produk untuk company unit."
        : "Kelola informasi kategori produk.";

  const headerTitle = isSystem
    ? "Kategori Produk Master"
    : isTenant
      ? "Kategori Produk Tenant"
      : isUnit
        ? "Kategori Produk Unit"
        : "Kategori Produk";

  const headerDescription = isSystem
    ? "Masukkan kode, nama, dan keterangan kategori master."
    : isTenant
      ? "Masukkan kategori khusus yang digunakan oleh tenant."
      : isUnit
        ? "Masukkan kategori khusus yang digunakan oleh company unit."
        : "Masukkan kode, nama, dan keterangan kategori produk.";

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        editId
          ? "Edit Kategori Produk"
          : "Tambah Kategori Produk"
      }
      description={scopeDescription}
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
              : "Simpan Kategori"}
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
            <Tags size={19} />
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
                ? `Perbarui ${headerTitle}`
                : `Tambah ${headerTitle}`}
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
            FORM FIELDS
        ================================================= */}

        <div className="space-y-5">

          {/* KODE */}

          <TextInput
            label="Kode"
            value={data.code}
            placeholder="Contoh: FOOD, DRINK, ELEC"
            iconLeft={<Hash size={17} />}
            onChange={(value) =>
              onChange(
                "code",
                String(value),
              )
            }
          />

          {/* NAMA */}

          <TextInput
            label="Nama Kategori"
            value={data.name}
            placeholder="Contoh: Makanan, Minuman, Elektronik"
            iconLeft={<Tags size={17} />}
            required
            onChange={(value) =>
              onChange(
                "name",
                String(value),
              )
            }
          />
          {/* ICON */}

          <SearchableSelect
            label="Icon"
            placeholder="Pilih icon kategori"
            searchPlaceholder="Cari icon..."
            emptyMessage="Icon tidak ditemukan"
            options={ICON_OPTIONS}
            value={data.icon ?? ""}
            onChange={(value) =>
              onChange(
                "icon",
                value,
              )
            }
            icon={<Tags size={17} />}
          />
          {/* KETERANGAN */}

          <TextAreaInput
            label="Keterangan"
            value={data.description}
            placeholder="Keterangan kategori produk"
            iconLeft={<FileText size={17} />}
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
