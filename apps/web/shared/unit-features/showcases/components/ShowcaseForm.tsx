//=====================================================================
// apps\web\shared\unit-features\showcase\components\ShowcaseForm.tsx
//=====================================================================

"use client";

import {
  FileText,
  Hash,
  Store,
  Warehouse as WarehouseIcon,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import Drawer from "@/components/Drawer";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import { useTheme } from "@/components/ui/theme/ThemeProvider";

import type {
  ShowcaseFormData,
  ShowcaseMode,
  ShowcaseWarehouseOption,
} from "../types/Showcases.types";

type ShowcaseFormProps = {
  mode: ShowcaseMode;
  open: boolean;
  onClose: () => void;
  loading: boolean;
  editId: string | null;
  form: ShowcaseFormData;
  warehouses: ShowcaseWarehouseOption[];
  onChange: (
    field: keyof ShowcaseFormData,
    value: string | boolean,
  ) => void;
  onSave: () => void;
};

export default function ShowcaseForm({
  mode,
  open,
  onClose,
  loading,
  editId,
  form,
  warehouses,
  onChange,
  onSave,
}: ShowcaseFormProps) {
  const { palette } = useTheme();

  const disabled =
    loading ||
    !form.warehouseId ||
    !form.nama.trim();

  const ownerLabel =
    mode === "TENANT"
      ? "tenant"
      : "unit usaha";

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        editId
          ? "Edit Etalase"
          : "Tambah Etalase"
      }
      description={
        editId
          ? "Perbarui informasi etalase yang dipilih."
          : `Daftarkan etalase baru ke ${ownerLabel}.`
      }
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
            className="flex-1 justify-center"
            disabled={loading}
            onClick={onClose}
          >
            Tutup
          </ActionButton>

          <ActionButton
            variant="primary"
            className="flex-1 justify-center"
            loading={loading}
            disabled={disabled}
            onClick={onSave}
          >
            {editId
              ? "Simpan Perubahan"
              : "Simpan Etalase"}
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Header */}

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
              background: `linear-gradient(
                135deg,
                ${palette.primary},
                ${palette.secondary}
              )`,
            }}
          >
            <Store size={19} />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--fg)]">
              {editId
                ? "Perbarui Etalase"
                : "Etalase Baru"}
            </p>

            <p
              className="
                mt-0.5
                text-[11px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Lengkapi informasi gudang, nama,
              slug, keterangan, dan urutan etalase.
            </p>
          </div>
        </div>

        {/* Form */}

        <div className="space-y-5">
          <SearchableSelect
            label="Gudang"
            options={warehouses}
            value={form.warehouseId}
            placeholder="Pilih gudang"
            onChange={(value) =>
              onChange(
                "warehouseId",
                String(value ?? ""),
              )
            }
            disabled={loading}
          />

          <TextInput
            label="Nama Etalase"
            value={form.nama}
            placeholder="Contoh: Etalase Produk Utama"
            iconLeft={
              <Store size={17} />
            }
            required
            disabled={loading}
            onChange={(value) =>
              onChange(
                "nama",
                String(value),
              )
            }
          />

          <TextInput
            label="Urutan"
            value={form.sortOrder}
            placeholder="Contoh: 1"
            iconLeft={
              <Hash size={17} />
            }
            disabled={loading}
            onChange={(value) =>
              onChange(
                "sortOrder",
                String(value),
              )
            }
          />

          <TextAreaInput
            label="Keterangan Etalase"
            value={form.description}
            placeholder="Contoh: Etalase untuk menampilkan produk utama."
            rows={2}
            iconLeft={
              <FileText size={17} />
            }
            disabled={loading}
            onChange={(value) =>
              onChange(
                "description",
                value,
              )
            }
          />

          {/* Status */}

          <div
            className="
              flex
              flex-col
              gap-3
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div className="flex items-center gap-3">
              <div
                className={`
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-xl
                  ${
                    form.isActive
                      ? "bg-[var(--success)]/10 text-[var(--success)]"
                      : "bg-[var(--surface)] text-[var(--text-soft)]"
                  }
                `}
              >
                <span
                  className={`
                    h-2.5
                    w-2.5
                    rounded-full
                    ${
                      form.isActive
                        ? "bg-[var(--success)] shadow-[0_0_10px_var(--success)]"
                        : "bg-[var(--text-soft)]"
                    }
                  `}
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-[var(--fg)]">
                  Status Etalase
                </p>

                <p
                  className="
                    mt-0.5
                    text-[10px]
                    text-[var(--text-soft)]
                  "
                >
                  Etalase{" "}
                  {form.isActive
                    ? "dapat digunakan"
                    : "tidak digunakan"}.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onChange(
                  "isActive",
                  !form.isActive,
                )
              }
              disabled={loading}
              className="
                inline-flex
                items-center
                gap-2
                self-start
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-3
                py-2
                text-[10px]
                font-semibold
                text-[var(--fg)]
                transition-all
                hover:border-[var(--primary)]/30
                disabled:cursor-not-allowed
                disabled:opacity-60
                sm:self-auto
              "
            >
              <span
                className={`
                  h-2
                  w-2
                  rounded-full
                  ${
                    form.isActive
                      ? "bg-[var(--success)]"
                      : "bg-[var(--text-soft)]"
                  }
                `}
              />

              {form.isActive
                ? "Aktif"
                : "Nonaktif"}
            </button>
          </div>

          {/* Informasi */}

          <div
            className="
              flex
              items-start
              gap-2.5
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-3
              py-2.5
            "
          >
            <WarehouseIcon
              size={14}
              className="
                mt-0.5
                shrink-0
                text-[var(--primary)]
              "
            />

            <p
              className="
                text-[10px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Etalase akan ditempatkan pada
              gudang yang dipilih.
            </p>
          </div>
        </div>
      </div>
    </Drawer>
  );
}
