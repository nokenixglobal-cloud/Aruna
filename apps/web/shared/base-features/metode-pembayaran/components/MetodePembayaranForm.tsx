//===============================================================================
// apps\web\shared\base-features\metode-pembayaran\components\MetodePembayaranForm.tsx
//===============================================================================

"use client";

import {
  CreditCard,
} from "lucide-react";

import TextInput
  from "@/components/ui/forms/TextInput";

import SearchableSelect
  from "@/components/ui/forms/SearchableSelect";

import TextAreaInput
  from "@/components/ui/forms/TextAreaInput";

import ActionButton
  from "@/components/ui/buttons/ActionButton";

import CheckboxFilterItem
  from "@/components/ui/forms/CheckboxFilterItem";

import type {
  MetodePembayaranFormData,
  MetodePembayaranMode,
} from "../types/metode-pembayaran.types";

/* =====================================================
   PROPS
===================================================== */

interface MetodePembayaranFormProps {
  form: MetodePembayaranFormData;

  mode: MetodePembayaranMode;

  loading?: boolean;

  availableTypeOptions: {
    value: string;
    label: string;
  }[];

  units?: {
    unitUuid: string;
    unitName: string;
  }[];

  onChange:
    <
      K extends keyof MetodePembayaranFormData,
    >(
      field: K,
      value: MetodePembayaranFormData[K],
    ) => void;

  onSubmit: () => void;

  onCancel: () => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function MetodePembayaranForm({
  form,
  mode,
  loading = false,
  availableTypeOptions,
  units = [],
  onChange,
  onSubmit,
  onCancel,
}: MetodePembayaranFormProps) {
  const unitOptions =
    units.map(
      (unit) => ({
        label:
          unit.unitName,

        value:
          unit.unitUuid,
      }),
    );

  const isEdit =
    Boolean(form.id);

  return (
    <div className="space-y-5">

      {/* =================================================
          INFORMASI METODE
      ================================================= */}

      <section
        className="
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
          sm:p-5
        "
      >
        <div className="mb-5">
          <h3
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Informasi Metode Pembayaran
          </h3>

          <p
            className="
              mt-1
              text-xs
              leading-5
              text-[var(--text-muted)]
            "
          >
            Tentukan tipe dan nama metode pembayaran.
          </p>
        </div>

        <div className="space-y-4">
          <SearchableSelect
            label="Tipe Metode"
            value={form.type}
            onChange={(value) =>
              onChange(
                "type",
                String(value),
              )
            }
            options={availableTypeOptions.map(
              (item) => ({
                label:
                  item.label,

                value:
                  item.value,
              }),
            )}
            placeholder="Pilih Tipe Metode"
            searchPlaceholder="Cari Tipe Metode..."
          />

          <TextInput
            label="Nama Metode"
            placeholder="Contoh: Kas Kecil, Transfer Bank BCA, QRIS"
            value={form.name}
            iconLeft={
              <CreditCard size={17} />
            }
            onChange={(value) =>
              onChange(
                "name",
                String(value),
              )
            }
          />
        </div>
      </section>

      {/* =================================================
          UNIT USAHA
      ================================================= */}

      {mode === "COMPANY" && (
        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-5">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Unit Usaha
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Tentukan unit usaha yang dapat menggunakan metode pembayaran ini.
            </p>
          </div>

          <SearchableSelect
            multiple
            value={
              form.unitUuids ?? []
            }
            onChange={(value) =>
              onChange(
                "unitUuids",
                Array.isArray(value)
                  ? value.map(String)
                  : [],
              )
            }
            options={unitOptions}
            placeholder="Pilih Unit Usaha"
            searchPlaceholder="Cari Unit Usaha..."
            renderOption={({
              option,
              selected,
            }) => (
              <CheckboxFilterItem
                label={
                  option.label
                }
                checked={
                  selected
                }
                disabled={
                  option.disabled
                }
                onChange={() =>
                  undefined
                }
                variant="default"
                size="md"
                fullWidth
              />
            )}
          />
        </section>
      )}

      {/* =================================================
          KETERANGAN
      ================================================= */}

      <section
        className="
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
          sm:p-5
        "
      >
        <div className="mb-5">
          <h3
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Keterangan
          </h3>

          <p
            className="
              mt-1
              text-xs
              leading-5
              text-[var(--text-muted)]
            "
          >
            Tambahkan informasi tambahan mengenai metode pembayaran.
          </p>
        </div>

        <TextAreaInput
          placeholder="Contoh: Digunakan untuk transaksi kas kecil..."
          value={
            form.description
          }
          onChange={(value) =>
            onChange(
              "description",
              String(value),
            )
          }
        />
      </section>

      {/* =================================================
          ACTION
      ================================================= */}

      <div
        className="
          sticky
          bottom-0
          z-10
          -mx-4
          mt-6
          flex
          gap-2
          border-t
          border-[var(--border-soft)]
          bg-[var(--surface)]
          px-4
          py-4
          sm:-mx-5
          sm:px-5
        "
      >
        <ActionButton
          variant="outline"
          className="
            flex-1
            justify-center
          "
          disabled={loading}
          onClick={onCancel}
        >
          Batal
        </ActionButton>

        <ActionButton
          variant="primary"
          className="
            flex-1
            justify-center
          "
          loading={loading}
          disabled={
            loading ||
            !form.name.trim() ||
            !form.type
          }
          onClick={onSubmit}
        >
          {loading
            ? "Menyimpan..."
            : isEdit
              ? "Update Metode"
              : "Simpan Metode"}
        </ActionButton>
      </div>
    </div>
  );
}

