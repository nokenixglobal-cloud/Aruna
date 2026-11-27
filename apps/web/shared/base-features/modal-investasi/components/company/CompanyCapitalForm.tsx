//======================================================
// apps\web\shared\base-features\modal-investasi\components\company\CompanyCapitalForm.tsx
//======================================================

"use client";

import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";

import type {
  CompanyCapitalFormData,
  CompanyCapitalOption,
  CompanyCapitalSourceType,
} from '../../types/company-capital.types';

/* =====================================================
   PROPS
===================================================== */

interface CompanyCapitalFormProps {
  form: CompanyCapitalFormData;

  parties: CompanyCapitalOption[];

  cashAccounts: CompanyCapitalOption[];

  onChange: <
    K extends keyof CompanyCapitalFormData
  >(
    field: K,
    value: CompanyCapitalFormData[K],
  ) => void;

}

/* =====================================================
   COMPONENT
===================================================== */

export default function CompanyCapitalForm({
  form,
  parties,
  cashAccounts,
  onChange,
}: CompanyCapitalFormProps) {
  return (
    <div className="space-y-6">

      {/* =================================================
          INFORMASI TRANSAKSI
      ================================================= */}

      <div className="space-y-4">

        <div>
          <p
            className="
              text-[10px]
              font-bold
              uppercase
              tracking-[0.16em]
              text-[var(--text-soft)]
            "
          >
            Informasi Transaksi
          </p>

          <p
            className="
              mt-1
              text-xs
              leading-5
              text-[var(--text-muted)]
            "
          >
            Lengkapi informasi modal atau investasi
            yang masuk ke perusahaan.
          </p>
        </div>

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >

          <div className="grid grid-cols-1 gap-5">

            {/* TANGGAL */}

            <DatePicker
              label="Tanggal Transaksi"
              value={form.transactionDate}
              onChange={(value) =>
                onChange(
                  "transactionDate",
                  value ?? "",
                )
              }
            />

            <SearchableSelect
              label="Jenis Transaksi Modal"
              required
              value={form.sourceType}
              options={[
                { value: "OPENING_CAPITAL", label: "Modal Awal" },
                { value: "CAPITAL_ADDITION", label: "Tambahan Modal" },
                { value: "OWNER_INVESTMENT", label: "Investasi Pemilik" },
              ]}
              onChange={(value) => onChange("sourceType", value as CompanyCapitalSourceType)}
            />

            {/* PEMILIK / INVESTOR */}

            <SearchableSelect
              label="Pemilik / Investor"
              required
              value={form.partyId}
              options={parties}
              onChange={(value) =>
                onChange(
                  "partyId",
                  String(value),
                )
              }
            />

            {/* AKUN KAS / BANK */}

            <SearchableSelect
              label="Akun Kas / Bank"
              value={form.cashAccountId}
              options={cashAccounts}
              onChange={(value) =>
                onChange(
                  "cashAccountId",
                  String(value),
                )
              }
            />

            {/* NOMINAL */}

            <TextInput
              label="Nominal"
              prefix="Rp"
              value={form.nominal || ""}
              format="thousand"
              inputMode="numeric"
              placeholder="0"
              className="text-right"
              onChange={(value) => {
                onChange(
                  "nominal",
                  Number(value || 0),
                );
              }}
            />

          </div>

        </div>

      </div>

      {/* =================================================
          KETERANGAN
      ================================================= */}

      <div className="space-y-3">
        <TextAreaInput
          label="Keterangan (opsional)"
          value={form.description}
          onChange={(value) =>
            onChange(
              "description",
              String(value),
            )
          }
        />

      </div>

      {/* =================================================
          SUMMARY
      ================================================= */}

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

        <div>
          <p
            className="
              text-[9px]
              font-bold
              uppercase
              tracking-[0.16em]
              text-[var(--text-soft)]
            "
          >
            Nilai Modal
          </p>

          <p
            className="
              mt-1
              text-xl
              font-bold
              tracking-tight
              text-[var(--primary)]
            "
          >
            Rp{" "}
            {Number(
              form.nominal || 0,
            ).toLocaleString("id-ID")}
          </p>
        </div>

        <div
          className="
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            px-3
            py-2
            text-[10px]
            font-medium
            text-[var(--text-muted)]
          "
        >
          Modal / Investasi
        </div>

      </div>

    </div>
  );
}
