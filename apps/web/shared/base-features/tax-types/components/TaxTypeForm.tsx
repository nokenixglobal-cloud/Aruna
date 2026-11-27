//======================================================
// apps/web/app/dashboard/(company)/keuangan/pengaturan/tax-types/components/TaxTypeForm.tsx
//======================================================

"use client";

import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import type {TaxTypeFormData} from "../types/tax-types.types";


/* =====================================================
   PROPS
===================================================== */

interface TaxTypeFormProps {
  form: TaxTypeFormData;
  loading: boolean;
  onChange: <
    K extends keyof TaxTypeFormData
  >(
    field: K,
    value: TaxTypeFormData[K],
  ) => void;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function TaxTypeForm({
  form,
  loading,
  onChange,
}: TaxTypeFormProps) {

  /* ===================================================
     PLACEHOLDER
  =================================================== */

  const typePlaceholder =
    form.category === "PPN"
      ? "Contoh: PPN"
      : "Contoh: PPh Pasal 21";

  const codePlaceholder =
    form.category === "PPN"
      ? "Contoh: PPN"
      : "Contoh: PPH21";

  const ratePlaceholder =
    form.category === "PPN"
      ? "Contoh: 11 atau 12"
      : "Contoh: 1.5 atau 2";


  /* ===================================================
     RATE CHANGE
  =================================================== */

  const handleRateChange = (
    value: unknown,
  ) => {

    const input =
      String(value ?? "");

    /*
     * Hanya angka dan titik.
     * Koma tidak digunakan.
     */
    let raw =
      input.replace(
        /[^0-9.]/g,
        "",
      );

    /*
     * Hanya izinkan satu titik.
     */
    const firstDot =
      raw.indexOf(".");

    if (firstDot !== -1) {

      raw =
        raw.slice(
          0,
          firstDot + 1,
        ) +
        raw
          .slice(firstDot + 1)
          .replace(
            /\./g,
            "",
          );
    }

    /*
     * Maksimal 4 angka
     * setelah titik.
     */
    if (firstDot !== -1) {

      const integerPart =
        raw.slice(
          0,
          firstDot,
        );

      const decimalPart =
        raw.slice(
          firstDot + 1,
        );

      raw =
        `${integerPart}.${decimalPart.slice(0, 4)}`;
    }

    /*
     * Simpan sebagai STRING.
     *
     * Ini penting supaya user bisa
     * mengetik:
     *
     * 11
     * 11.
     * 11.5
     * 11.25
     */
    onChange(
      "rate",
      raw,
    );
  };


  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className="
        space-y-5
      "
    >

      {/* =================================================
          INFO
      ================================================= */}

      <div
        className="
          rounded-2xl
          border
          border-[var(--primary)]/15
          bg-[var(--brand-primary-soft)]
          px-4
          py-3
        "
      >

        <p
          className="
            text-xs
            font-semibold
            text-[var(--fg)]
          "
        >
          Jenis Pajak{" "}
          {form.category || ""}
        </p>

        <p
          className="
            mt-1
            text-[10px]
            leading-5
            text-[var(--text-soft)]
          "
        >
          Tambahkan jenis pajak dan tarif yang
          dapat digunakan pada transaksi keuangan.
        </p>

      </div>


      {/* =================================================
          CATEGORY
      ================================================= */}

      <div
        className="
          flex
          items-center
          justify-between
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-3
          py-2.5
        "
      >

        <span
          className="
            text-[10px]
            text-[var(--text-soft)]
          "
        >
          Kategori Pajak
        </span>

        <span
          className="
            rounded-lg
            bg-[var(--brand-primary-soft)]
            px-2.5
            py-1
            text-xs
            font-semibold
            text-[var(--primary)]
          "
        >
          {form.category}
        </span>

      </div>


      {/* =================================================
          FORM
      ================================================= */}

      <div
        className="
          space-y-4
        "
      >

        {/* =================================================
            TYPE
        ================================================= */}

        <TextInput
          label="Jenis Pajak"
          placeholder={
            typePlaceholder
          }
          value={
            form.type
          }
          disabled={
            loading
          }
          onChange={(
            value,
          ) =>
            onChange(
              "type",
              String(value),
            )
          }
        />


        {/* =================================================
            RATE
        ================================================= */}

        <TextInput
          label="Tarif Pajak (%)"
          placeholder={
            ratePlaceholder
          }
          value={
            form.rate
          }
          disabled={
            loading
          }
          className="
            text-right
          "
          onChange={
            handleRateChange
          }
        />

        <p
          className="
            -mt-2
            text-[10px]
            leading-4
            text-[var(--text-soft)]
          "
        >
          Gunakan titik untuk nilai desimal.
          Contoh: 11, 12, 1.5, atau 2.
          Maksimal 4 angka desimal.
        </p>


        {/* =================================================
            CODE
        ================================================= */}

        <TextInput
          label="Kode"
          placeholder={
            codePlaceholder
          }
          value={
            form.code
          }
          disabled={
            loading
          }
          onChange={(
            value,
          ) =>
            onChange(
              "code",
              String(
                value,
              ).toUpperCase(),
            )
          }
        />


        {/* =================================================
            NAME
        ================================================= */}

        <TextInput
          label="Nama Pajak"
          placeholder="
            Contoh: Pajak Pertambahan Nilai
          "
          value={
            form.name
          }
          disabled={
            loading
          }
          onChange={(
            value,
          ) =>
            onChange(
              "name",
              String(value),
            )
          }
        />


        {/* =================================================
            DESCRIPTION
        ================================================= */}

        <TextAreaInput
          label="
            Keterangan (opsional)
          "
          placeholder="
            Keterangan jenis pajak...
          "
          value={
            form.description
          }
          disabled={
            loading
          }
          onChange={(
            value,
          ) =>
            onChange(
              "description",
              String(value),
            )
          }
        />

      </div>

    </div>
  );
}