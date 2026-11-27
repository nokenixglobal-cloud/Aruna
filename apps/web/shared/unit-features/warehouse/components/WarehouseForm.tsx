//=====================================================================
// apps\web\shared\unit-features\warehouse\components\WarehouseForm.tsx
//=====================================================================

"use client";

import {
  FileText,
  Hash,
  MapPin,
  Ruler,
  Thermometer,
  Warehouse as WarehouseIcon,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import Drawer from "@/components/Drawer";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import { useTheme } from "@/components/ui/theme/ThemeProvider";

import type {
  WarehouseFormData,
  WarehouseMode,
  WarehouseUnitsOption,
} from "../types/Warehouses.types";

type WarehouseFormProps = {
  mode: WarehouseMode;
  open: boolean;
  onClose: () => void;
  loading: boolean;
  editId: string | null;
  form: WarehouseFormData;
  productUnits: WarehouseUnitsOption[];
  onChange: (
    field: keyof WarehouseFormData,
    value: string | boolean,
  ) => void;
  onSave: () => void;
};

const formatCapacityInput = (
  value: string,
): string => {
  const cleaned = value.replace(
    /[^\d,]/g,
    "",
  );

  const commaIndex =
    cleaned.indexOf(",");

  const integerRaw =
    commaIndex >= 0
      ? cleaned.slice(0, commaIndex)
      : cleaned;

  const decimalRaw =
    commaIndex >= 0
      ? cleaned.slice(commaIndex + 1)
      : "";

  const integerPart =
    integerRaw.replace(
      /^0+(?=\d)/,
      "",
    );

  const groupedInteger =
    integerPart.replace(
      /\B(?=(\d{3})+(?!\d))/g,
      ".",
    );

  if (commaIndex >= 0) {
    return `${groupedInteger || "0"},${decimalRaw.slice(
      0,
      2,
    )}`;
  }

  return groupedInteger;
};

export default function WarehouseForm({
  mode,
  open,
  onClose,
  loading,
  editId,
  form,
  productUnits,
  onChange,
  onSave,
}: WarehouseFormProps) {
  const { palette } = useTheme();

  const disabled =
    loading ||
    !form.nama.trim() ||
    !form.alamat.trim();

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
          ? "Edit Gudang"
          : "Tambah Gudang"
      }
      description={
        editId
          ? "Perbarui informasi gudang yang dipilih."
          : `Daftarkan lokasi gudang baru ke ${ownerLabel}.`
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
              : "Simpan Gudang"}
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
            <WarehouseIcon size={19} />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--fg)]">
              {editId
                ? "Perbarui Gudang"
                : "Gudang Baru"}
            </p>

            <p
              className="
                mt-0.5
                text-[11px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Lengkapi informasi kode, nama,
              kapasitas, suhu, keterangan, dan alamat gudang.
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-5">
          <TextInput
            label="Kode Gudang"
            value={form.kode}
            placeholder="Contoh: GDG-001"
            iconLeft={<Hash size={17} />}
            disabled={loading}
            onChange={(value) =>
              onChange(
                "kode",
                String(value),
              )
            }
          />

          <TextInput
            label="Nama Gudang"
            value={form.nama}
            placeholder="Contoh: Gudang Utama"
            iconLeft={
              <WarehouseIcon size={17} />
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
            label="Kapasitas"
            value={form.kapasitas}
            placeholder="Contoh: 1.000,00"
            className="text-right"
            iconLeft={<Ruler size={17} />}
            disabled={loading}
            onChange={(value) => {
              const formatted =
                formatCapacityInput(
                  String(value),
                );

              onChange(
                "kapasitas",
                formatted,
              );
            }}
          />

          <SearchableSelect
            label="Satuan Kapasitas"
            options={productUnits}
            value={form.productUnitId}
            placeholder="Pilih satuan kapasitas"
            onChange={(value) =>
              onChange(
                "productUnitId",
                String(value ?? ""),
              )
            }
            disabled={loading}
          />

          <TextInput
            label="Suhu Celsius"
            value={form.suhu}
            placeholder="Contoh: 25"
            iconLeft={
              <Thermometer size={17} />
            }
            disabled={loading}
            onChange={(value) =>
              onChange(
                "suhu",
                String(value),
              )
            }
          />

          <TextAreaInput
            label="Keterangan Gudang"
            value={form.description}
            placeholder="Contoh: Gudang utama untuk penyimpanan produk."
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

          <TextInput
            label="Alamat Gudang"
            value={form.alamat}
            placeholder="Contoh: Jl. Industri No. 10"
            iconLeft={
              <MapPin size={17} />
            }
            required
            disabled={loading}
            onChange={(value) =>
              onChange(
                "alamat",
                String(value),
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
                  Status Operasional
                </p>

                <p
                  className="
                    mt-0.5
                    text-[10px]
                    text-[var(--text-soft)]
                  "
                >
                  Gudang{" "}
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
            <Ruler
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
              Kapasitas akan disimpan menggunakan
              satuan produk yang dipilih.
            </p>
          </div>
        </div>
      </div>
    </Drawer>
  );
}

