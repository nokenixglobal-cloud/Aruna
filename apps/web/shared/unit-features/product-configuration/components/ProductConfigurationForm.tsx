// ======================================================
// apps/web/shared/unit-features/product-configuration/components/ProductConfigurationForm.tsx
// ======================================================

"use client";

import {
  Layers3,
  Package,
  Tags,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import Drawer from "@/components/Drawer";

import { useTheme } from "@/components/ui/theme/ThemeProvider";

import type {
  ProductCategoryConfigurationPayload,
  ProductConfigurationMode,
} from "../types/ProductConfiguration.types";

// =====================================================
// TYPES
// =====================================================

type ProductConfigurationFormProps = {
  open: boolean;
  onClose: () => void;

  mode: ProductConfigurationMode;

  loading: boolean;

  data: ProductCategoryConfigurationPayload;

  onChange: (
    field: keyof ProductCategoryConfigurationPayload,
    value: string | boolean | null,
  ) => void;

  onSave: () => void;

  editId?: string | null;

  categoryName?: string;
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductConfigurationForm({
  open,
  onClose,
  mode,
  loading,
  data,
  onChange,
  onSave,
  editId,
  categoryName,
}: ProductConfigurationFormProps) {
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
        : "Kelola konfigurasi kategori produk.";

  const headerTitle = isSystem
    ? "Kategori Produk Master"
    : isTenant
      ? "Kategori Produk Tenant"
      : isUnit
        ? "Kategori Produk Unit"
        : "Kategori Produk";

  const headerDescription = isSystem
    ? "Kelola kategori master yang menjadi referensi konfigurasi."
    : isTenant
      ? "Buat kategori custom atau konfigurasi kategori untuk tenant."
      : isUnit
        ? "Buat kategori custom atau konfigurasi kategori untuk company unit."
        : "Kelola informasi kategori produk.";

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        editId
          ? "Edit Konfigurasi Kategori"
          : "Tambah Konfigurasi Kategori"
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
            <Layers3 size={19} />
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
            CONFIGURATION SOURCE
        ================================================= */}

        {!isSystem && (
          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            <div className="flex items-center gap-2">
              <Tags
                size={16}
                className="text-[var(--primary)]"
              />

              <p
                className="
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Sumber Kategori
              </p>
            </div>

            <p
              className="
                mt-1
                text-[10px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              {data.is_custom
                ? isTenant
                  ? "Kategori ini dibuat khusus untuk konfigurasi tenant."
                  : "Kategori ini dibuat khusus untuk konfigurasi company unit."
                : "Kategori ini menggunakan kategori dari master produk."}
            </p>
          </div>
        )}

        {/* =================================================
            CATEGORY CONTEXT
        ================================================= */}

        {categoryName && (
          <div
            className="
              flex
              items-center
              gap-3
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-3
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
                text-[var(--primary)]
              "
            >
              <Tags size={16} />
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-wider
                  text-[var(--text-soft)]
                "
              >
                Kategori
              </p>

              <p
                className="
                  mt-0.5
                  truncate
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {categoryName}
              </p>
            </div>
          </div>
        )}

        {/* =================================================
            FORM CONTENT
        ================================================= */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >
          <div className="flex items-center gap-2">
            <Package
              size={16}
              className="text-[var(--primary)]"
            />

            <p
              className="
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              Detail Kategori
            </p>
          </div>

          {/* NAME */}

          <div className="mt-4">
            <label
              className="
                mb-1.5
                block
                text-[10px]
                font-semibold
                text-[var(--fg)]
              "
            >
              Nama Kategori
            </label>

            <input
              value={data.name}
              onChange={(event) =>
                onChange(
                  "name",
                  event.target.value,
                )
              }
              disabled={loading}
              placeholder="Contoh: Elektronik"
              className="
                w-full
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-3
                py-2.5
                text-xs
                text-[var(--fg)]
                outline-none
                transition
                focus:border-[var(--primary)]/50
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            />
          </div>

          {/* CODE */}

          <div className="mt-3">
            <label
              className="
                mb-1.5
                block
                text-[10px]
                font-semibold
                text-[var(--fg)]
              "
            >
              Kode
            </label>

            <input
              value={data.code}
              onChange={(event) =>
                onChange(
                  "code",
                  event.target.value,
                )
              }
              disabled={loading}
              placeholder="Contoh: ELEC"
              className="
                w-full
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-3
                py-2.5
                font-mono
                text-xs
                text-[var(--fg)]
                uppercase
                outline-none
                transition
                focus:border-[var(--primary)]/50
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            />
          </div>

          {/* DESCRIPTION */}

          <div className="mt-3">
            <label
              className="
                mb-1.5
                block
                text-[10px]
                font-semibold
                text-[var(--fg)]
              "
            >
              Deskripsi
            </label>

            <textarea
              value={data.description ?? ""}
              onChange={(event) =>
                onChange(
                  "description",
                  event.target.value,
                )
              }
              disabled={loading}
              rows={3}
              placeholder="Deskripsi kategori (opsional)"
              className="
                w-full
                resize-none
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-3
                py-2.5
                text-xs
                text-[var(--fg)]
                outline-none
                transition
                focus:border-[var(--primary)]/50
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            />
          </div>
        </div>
      </div>
    </Drawer>
  );
}
