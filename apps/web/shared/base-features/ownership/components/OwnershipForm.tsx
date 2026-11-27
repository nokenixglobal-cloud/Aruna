//======================================================
// apps\web\shared\base-features\ownership\components\OwnershipForm.tsx
//======================================================

"use client";

import dayjs from "dayjs";

import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";

import type {
  OwnershipFormProps,
} from "../types/ownership.types";

export default function OwnershipForm({
  mode,
  form,
  onChange,
}: OwnershipFormProps) {

  if (
    mode === "koperasi"
  ) {
    return (
      <div
        className="
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-5
        "
      >
        <p
          className="
            text-sm
            leading-6
            text-[var(--text-soft)]
          "
        >
          Penambahan anggota koperasi
          menggunakan modul keanggotaan
          koperasi.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div
        className="
          grid
          grid-cols-1
          gap-5
        "
      >

        <TextInput
          label="Nama Lengkap"
          value={form.name}
          onChange={(value) =>
            onChange(
              "name",
              String(value),
            )
          }
          required
        />

        <TextInput
          label="No. NIK"
          type="text"
          inputMode="numeric"
          maxLength={16}
          value={
            form.identityNumber
          }
          onChange={(value) =>
            onChange(
              "identityNumber",
              String(value).replace(/\D/g, "").slice(0, 16),
            )
          }
          helperText="Wajib 16 digit angka."
          required
        />

        <TextInput
          label="Tempat Lahir"
          value={
            form.birthPlace
          }
          onChange={(value) =>
            onChange(
              "birthPlace",
              String(value),
            )
          }
        />

        <DatePicker
          label="Tanggal Lahir"
          value={
            form.birthDate
          }
          onChange={(
            value: any,
          ) => {

            if (!value) {

              onChange(
                "birthDate",
                "",
              );

              return;
            }

            onChange(
              "birthDate",
              dayjs(value).format(
                "YYYY-MM-DD",
              ),
            );

          }}
        />

        <TextInput
          label="NPWP"
          type="text"
          inputMode="numeric"
          maxLength={16}
          value={
            form.npwp
          }
          onChange={(value) =>
            onChange(
              "npwp",
              String(value).replace(/\D/g, "").slice(0, 16),
            )
          }
          helperText="16 digit angka tanpa titik atau strip."
        />

        <TextAreaInput
          label="Alamat"
          value={
            form.address
          }
          onChange={(value) =>
            onChange(
              "address",
              String(value),
            )
          }
        />

      </div>

    </div>
  );
}
