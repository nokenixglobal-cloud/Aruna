//=========================================================================================
// apps\web\app\dashboard\(company)\keuangan\permintaan-dana\components\FundRequestForm.tsx
//=========================================================================================

"use client";

import { useMemo } from "react";

import {
  AlertTriangle,
  Banknote,
  CalendarDays,
  FileText,
  UserRound,
  WalletCards,
  ReceiptText,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import DatePicker from "@/components/ui/forms/DatePicker";

/* =====================================================
   TYPES
===================================================== */

export type PaymentMethod =
  | "cash"
  | "transfer";

export type TaxTypeOption = {
  id: string;
  code: string;
  category: "PPN" | "PPh";
  type: string;
  rate: number;
  name: string;
  description?: string | null;
  isActive: boolean;
};

export type FundRequestFormValues = {
  amount: number;
  needed_date: string;

  description: string;
  invoice_number: string;

  receiver_name: string;
  receiver_phone: string;

  payment_method: PaymentMethod;

  bank_name: string;
  bank_account: string;
  bank_account_name: string;

  attachment: File | null;

  /* =================================================
     TAX
  ================================================= */

  use_tax: boolean;
  tax_type_id: string;
  tax_rate: number;
  tax_amount: number;
};

type ApprovalLimit = {
  id: string;
  role_id: string;
  role_name: string;
  nominal: number;
  keterangan?: string | null;
  is_active: boolean;
};

type Props = {
  value: FundRequestFormValues;

  onChange: (
    value: FundRequestFormValues,
  ) => void;

  maxAmount?: number;

  expenseTypeName?: string;

  approvalLimits?: ApprovalLimit[];

  requiredApprovalJabatan:
    | {
        id: string;
        name: string;
      }
    | null;

  loadingApprovalLimits?: boolean;

  /* =================================================
     TAX TYPES
  ================================================= */

  taxTypes?: TaxTypeOption[];

  loadingTaxTypes?: boolean;
};

/* =====================================================
   HELPERS
===================================================== */

const formatRupiah = (
  value: number,
) =>
  `Rp ${(Number(value) || 0).toLocaleString(
    "id-ID",
  )}`;

const extractValue = (
  value: unknown,
) => {
  if (
    value &&
    typeof value === "object" &&
    "target" in value
  ) {
    return String(
      (
        value as {
          target?: {
            value?: unknown;
          };
        }
      ).target?.value ?? "",
    );
  }

  return String(value ?? "");
};

/* =====================================================
   COMPONENT
===================================================== */

export default function FundRequestForm({
  value,
  onChange,
  maxAmount,
  expenseTypeName,
  approvalLimits = [],
  requiredApprovalJabatan,
  loadingApprovalLimits = false,
  taxTypes = [],
  loadingTaxTypes = false,
}: Props) {

  /* ===================================================
     UPDATE
  =================================================== */

  const update = <
    K extends keyof FundRequestFormValues,
  >(
    key: K,
    nextValue: FundRequestFormValues[K],
  ) => {
    onChange({
      ...value,
      [key]: nextValue,
    });
  };

  /* ===================================================
     AMOUNT
  =================================================== */

  const handleAmountChange = (
    rawValue: unknown,
  ) => {
    const raw =
      extractValue(
        rawValue,
      ).replace(/\D/g, "");

    const amount =
      Number(raw) || 0;

    update(
      "amount",
      amount,
    );

    if (
      value.use_tax &&
      value.tax_rate > 0
    ) {
      const taxAmount =
        Math.round(
          (amount *
            Number(value.tax_rate)) /
            100,
        );

      update(
        "tax_amount",
        taxAmount,
      );
    }
  };

  const amountDisplay =
    value.amount > 0
      ? value.amount.toLocaleString(
          "id-ID",
        )
      : "";

  /* ===================================================
     SELECTED TAX
  =================================================== */

  const selectedTaxType =
    useMemo(
      () =>
        taxTypes.find(
          (item) =>
            item.id ===
            value.tax_type_id,
        ) ?? null,
      [
        taxTypes,
        value.tax_type_id,
      ],
    );

  /* ===================================================
     TAX CALCULATION
  =================================================== */

  const taxAmount =
    useMemo(() => {
      if (
        !value.use_tax ||
        !selectedTaxType ||
        value.amount <= 0
      ) {
        return 0;
      }

      return Math.round(
        (Number(value.amount) *
          Number(selectedTaxType.rate)) /
          100,
      );
    }, [
      value.use_tax,
      value.amount,
      selectedTaxType,
    ]);

  const totalAmount =
    useMemo(
      () =>
        Number(value.amount ?? 0) +
        Number(taxAmount ?? 0),
      [
        value.amount,
        taxAmount,
      ],
    );

  /* ===================================================
     REMAINING BUDGET
  =================================================== */

  const remainingAmount =
    useMemo(
      () =>
        Math.max(
          Number(maxAmount ?? 0) -
            Number(value.amount ?? 0),
          0,
        ),
      [
        maxAmount,
        value.amount,
      ],
    );

  /* ===================================================
     BUDGET
  =================================================== */

  const exceedsBudget =
    maxAmount !== undefined &&
    totalAmount > maxAmount;

  /* ===================================================
     TAX TOGGLE
  =================================================== */

  const handleTaxToggle = (
    checked: boolean,
  ) => {
    if (!checked) {
      onChange({
        ...value,
        use_tax: false,
        tax_type_id: "",
        tax_rate: 0,
        tax_amount: 0,
      });

      return;
    }

    onChange({
      ...value,
      use_tax: true,
      tax_type_id: "",
      tax_rate: 0,
      tax_amount: 0,
    });
  };

  /* ===================================================
     TAX TYPE
  =================================================== */

  const handleTaxTypeChange = (
    taxTypeId: string,
  ) => {
    const taxType =
      taxTypes.find(
        (item) =>
          item.id === taxTypeId,
      );

    if (!taxType) {
      onChange({
        ...value,
        tax_type_id: "",
        tax_rate: 0,
        tax_amount: 0,
      });

      return;
    }

    const calculatedTax =
      Math.round(
        (Number(value.amount) *
          Number(taxType.rate)) /
          100,
      );

    onChange({
      ...value,
      tax_type_id:
        taxType.id,
      tax_rate:
        Number(taxType.rate),
      tax_amount:
        calculatedTax,
    });
  };

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <GlassCard
      className="
        overflow-hidden
        p-0
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          border-b
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]/30
          px-5
          py-5
          sm:px-6
        "
      >
        <div
          className="
            flex
            items-start
            gap-3
          "
        >
          <div
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <FileText size={18} />
          </div>

          <div
            className="
              flex
              flex-col
              gap-4
              lg:flex-row
              lg:items-start
              lg:justify-between
            "
          >
            <div className="min-w-0 flex-1">
              <p
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.16em]
                  text-[var(--primary)]
                "
              >
                Tahap 2 · Detail Kebutuhan
              </p>

              <h2
                className="
                  mt-1
                  flex
                  flex-wrap
                  items-center
                  gap-x-2
                  gap-y-1
                  text-base
                  font-bold
                  text-[var(--fg)]
                  sm:text-lg
                "
              >
                <span>
                  {expenseTypeName ||
                    "Detail Permintaan Dana"}
                </span>

                {maxAmount !== undefined && (
                  <>
                    <span
                      className="
                        text-[var(--text-soft)]
                      "
                    >
                      |
                    </span>

                    <span
                      className="
                        text-[var(--primary)]
                      "
                    >
                      Sisa Pagu{" "}
                      {formatRupiah(maxAmount)}
                    </span>
                  </>
                )}
              </h2>

              <p
                className="
                  mt-1
                  max-w-2xl
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Lengkapi nominal, transaksi,
                pajak, penerima dana, metode
                pembayaran, dan dokumen pendukung.
              </p>
            </div>

            {/* =================================================
                BANNER PAGU
            ================================================= */}

            {exceedsBudget && (
              <div
                className="
                  w-full
                  shrink-0
                  rounded-xl
                  border
                  border-[var(--danger)]/30
                  bg-[var(--danger)]/5
                  px-4
                  py-3
                  lg:w-[460px]
                  xl:w-[520px]
                "
              >
                <div
                  className="
                    flex
                    items-start
                    gap-3
                  "
                >
                  <div
                    className="
                      flex
                      h-8
                      w-8
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      bg-[var(--danger)]/10
                      text-[var(--danger)]
                    "
                  >
                    <WalletCards size={16} />
                  </div>

                  <div className="min-w-0">
                    <p
                      className="
                        text-[10px]
                        font-bold
                        uppercase
                        tracking-[0.12em]
                        text-[var(--danger)]
                      "
                    >
                      Sisa Pagu Tidak Mencukupi
                    </p>

                    <p
                      className="
                        mt-1
                        text-xs
                        leading-5
                        text-[var(--fg)]
                      "
                    >
                      Nilai pengajuan{" "}
                      <strong>
                        {formatRupiah(
                          value.amount,
                        )}
                      </strong>{" "}
                      melebihi sisa pagu{" "}
                      <strong>
                        {formatRupiah(
                          maxAmount ?? 0,
                        )}
                      </strong>
                      .
                    </p>

                    <p
                      className="
                        mt-1
                        text-[10px]
                        leading-4
                        text-[var(--text-soft)]
                      "
                    >
                      Pengajuan dana belum dapat
                      dikirim. Silakan ajukan revisi
                      anggaran terlebih dahulu.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        className="
          space-y-7
          p-5
          sm:p-6
        "
      >
        {/* =================================================
            TRANSACTION INFORMATION
        ================================================= */}

        <section className="space-y-4">
          <div
            className="
              flex
              flex-col
              gap-4
              lg:flex-row
              lg:items-center
            "
          >
            <div
              className="
                flex
                items-center
                gap-3
              "
            >
              <div
                className="
                  flex
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-lg
                  bg-[var(--brand-primary-soft)]
                  text-[var(--primary)]
                "
              >
                <WalletCards size={15} />
              </div>

              <div>
                <h3
                  className="
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Informasi Transaksi
                </h3>

                <p
                  className="
                    mt-0.5
                    text-[10px]
                    text-[var(--text-soft)]
                  "
                >
                  Tentukan nominal dan referensi transaksi.
                </p>
              </div>
            </div>

            {/* =================================================
                APPROVAL
            ================================================= */}

            {!loadingApprovalLimits && value.amount > 0 && !approvalLimits.some((limit) => limit.is_active && Number(limit.nominal) >= totalAmount) && (
              <div className="rounded-xl border border-[var(--warning)]/25 bg-[var(--warning)]/5 px-4 py-3 text-xs text-[var(--fg)]">
                Belum ada role aktif dengan limit approval yang mencukupi. Atur limit approval sebelum mengirim pengajuan.
              </div>
            )}

            {!loadingApprovalLimits &&
              requiredApprovalJabatan !== null && (
                <div
                  className="
                    w-fit
                    max-w-full
                    rounded-xl
                    border
                    border-[var(--primary)]/25
                    bg-[var(--brand-primary-soft)]
                    px-4
                    py-3
                  "
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="
                        flex
                        h-8
                        w-8
                        shrink-0
                        items-center
                        justify-center
                        rounded-lg
                        bg-[var(--primary)]/10
                        text-[var(--primary)]
                      "
                    >
                      <AlertTriangle size={16} />
                    </div>

                    <div className="min-w-0">
                      <p
                        className="
                          text-[10px]
                          font-bold
                          uppercase
                          tracking-[0.12em]
                          text-[var(--primary)]
                        "
                      >
                        Persetujuan Diperlukan
                      </p>

                      <p
                        className="
                          mt-1
                          text-xs
                          leading-5
                          text-[var(--fg)]
                        "
                      >
                        Pengajuan sebesar{" "}
                        <strong>
                          {formatRupiah(
                            value.amount,
                          )}
                        </strong>{" "}
                        membutuhkan persetujuan dari{" "}
                        <strong
                          className="
                            text-[var(--primary)]
                          "
                        >
                          {
                            requiredApprovalJabatan.name
                          }
                        </strong>
                      </p>
                    </div>
                  </div>
                </div>
              )}
          </div>

          <div
            className="
              grid
              gap-4
              md:grid-cols-[1fr_1.35fr]
            "
          >
            {/* =================================================
                NOMINAL
            ================================================= */}

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]/40
                p-4
              "
            >
              <p
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Nominal Pengajuan
              </p>

              <div className="mt-3">
                <TextInput
                  label="Nilai Pengajuan"
                  prefix="Rp"
                  value={
                    amountDisplay
                  }
                  onChange={
                    handleAmountChange
                  }
                  placeholder="0"
                  className="text-right"
                />
              </div>

              {maxAmount !== undefined && (
                <div
                  className="
                    mt-3
                    rounded-xl
                    bg-[var(--card)]
                    px-3
                    py-2.5
                  "
                >
                  <div
                    className="
                      flex
                      items-center
                      justify-between
                      gap-3
                    "
                  >
                    <span
                      className="
                        text-[10px]
                        font-semibold
                        text-[var(--text-soft)]
                      "
                    >
                      Sisa pagu
                    </span>

                    <span
                      className="
                        text-xs
                        font-bold
                        text-[var(--primary)]
                      "
                    >
                      {formatRupiah(
                        remainingAmount,
                      )}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* =================================================
                INVOICE
            ================================================= */}

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]/40
                p-4
              "
            >
              <p
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Referensi Transaksi
              </p>

              <div className="mt-3">
                <TextInput
                  label="No. Invoice"
                  value={
                    value.invoice_number
                  }
                  onChange={(
                    nextValue,
                  ) =>
                    update(
                      "invoice_number",
                      extractValue(
                        nextValue,
                      ),
                    )
                  }
                  placeholder="Nomor invoice / referensi"
                />
              </div>

              <p
                className="
                  mt-2
                  text-[10px]
                  leading-4
                  text-[var(--text-soft)]
                "
              >
                Isi nomor invoice atau referensi
                transaksi apabila tersedia.
              </p>
            </div>
          </div>
        </section>

        <div
          className="
            h-px
            bg-[var(--border-soft)]
          "
        />

        {/* =================================================
            TAX
        ================================================= */}

        <section className="space-y-4">
          <div
            className="
              flex
              items-center
              gap-3
            "
          >
            <div
              className="
                flex
                h-8
                w-8
                items-center
                justify-center
                rounded-lg
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              "
            >
              <ReceiptText size={15} />
            </div>

            <div>
              <h3
                className="
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                Pajak
              </h3>

              <p
                className="
                  mt-0.5
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Tentukan apakah transaksi menggunakan
                pajak.
              </p>
            </div>
          </div>

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]/35
              p-2
            "
          >
            <CheckboxFilterItem
              label="Menggunakan Pajak"
              description={
                value.use_tax
                  ? "Pilih jenis pajak yang berlaku pada transaksi ini."
                  : "Aktifkan jika transaksi memiliki kewajiban pajak."
              }
              checked={
                value.use_tax
              }
              onChange={
                handleTaxToggle
              }
              disabled={
                loadingTaxTypes ||
                taxTypes.length === 0
              }
              variant="soft"
              fullWidth
              badge={
                loadingTaxTypes
                  ? {
                      label: "Memuat",
                      tone: "info",
                    }
                  : taxTypes.length === 0
                    ? {
                        label: "Tidak tersedia",
                        tone: "neutral",
                      }
                    : value.use_tax
                      ? {
                          label: "Aktif",
                          tone: "success",
                        }
                      : undefined
              }
            />
          </div>

          {value.use_tax && (
            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]/40
                p-4
              "
            >
              <div
                className="
                  grid
                  gap-5
                  md:grid-cols-[1.4fr_0.6fr]
                "
              >
                {/* TAX TYPE */}

                <div>
                  <label
                    className="
                      text-sm
                      font-medium
                      text-[var(--fg)]
                    "
                  >
                    Jenis Pajak
                  </label>

                  <select
                    value={
                      value.tax_type_id
                    }
                    onChange={(event) =>
                      handleTaxTypeChange(
                        event.target.value,
                      )
                    }
                    disabled={
                      loadingTaxTypes ||
                      taxTypes.length === 0
                    }
                    className="
                      mt-2
                      w-full
                      rounded-xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface)]
                      px-3
                      py-2.5
                      text-sm
                      text-[var(--fg)]
                      outline-none
                      transition
                      focus:border-[var(--primary)]
                      focus:ring-2
                      focus:ring-[var(--brand-primary-soft)]
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                    "
                  >
                    <option value="">
                      Pilih jenis pajak
                    </option>

                    {taxTypes.map(
                      (tax) => (
                        <option
                          key={tax.id}
                          value={tax.id}
                        >
                          {tax.code} —{" "}
                          {tax.name} (
                          {tax.rate}%)
                        </option>
                      ),
                    )}
                  </select>

                  {selectedTaxType
                    ?.description && (
                    <p
                      className="
                        mt-2
                        text-[10px]
                        leading-4
                        text-[var(--text-soft)]
                      "
                    >
                      {
                        selectedTaxType.description
                      }
                    </p>
                  )}
                </div>

                {/* RATE */}

                <div>
                  <p
                    className="
                      text-[9px]
                      font-bold
                      uppercase
                      tracking-[0.12em]
                      text-[var(--text-soft)]
                    "
                  >
                    Tarif Pajak
                  </p>

                  <p
                    className="
                      mt-2
                      text-2xl
                      font-bold
                      text-[var(--primary)]
                    "
                  >
                    {selectedTaxType
                      ? `${selectedTaxType.rate}%`
                      : "-"}
                  </p>

                  {selectedTaxType && (
                    <p
                      className="
                        mt-1
                        text-[10px]
                        text-[var(--text-soft)]
                      "
                    >
                      {selectedTaxType.category} ·{" "}
                      {selectedTaxType.type}
                    </p>
                  )}
                </div>
              </div>

              {/* TAX SUMMARY */}

              {selectedTaxType && (
                <div
                  className="
                    mt-5
                    grid
                    gap-3
                    md:grid-cols-3
                  "
                >
                  <div
                    className="
                      rounded-xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--card)]
                      p-3
                    "
                  >
                    <p
                      className="
                        text-[9px]
                        font-semibold
                        uppercase
                        tracking-[0.1em]
                        text-[var(--text-soft)]
                      "
                    >
                      Dasar Pengajuan
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        font-bold
                        text-[var(--fg)]
                      "
                    >
                      {formatRupiah(
                        value.amount,
                      )}
                    </p>
                  </div>

                  <div
                    className="
                      rounded-xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--card)]
                      p-3
                    "
                  >
                    <p
                      className="
                        text-[9px]
                        font-semibold
                        uppercase
                        tracking-[0.1em]
                        text-[var(--text-soft)]
                      "
                    >
                      Nilai Pajak
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        font-bold
                        text-[var(--warning)]
                      "
                    >
                      {formatRupiah(
                        taxAmount,
                      )}
                    </p>
                  </div>

                  <div
                    className="
                      rounded-xl
                      border
                      border-[var(--primary)]/20
                      bg-[var(--brand-primary-soft)]
                      p-3
                    "
                  >
                    <p
                      className="
                        text-[9px]
                        font-semibold
                        uppercase
                        tracking-[0.1em]
                        text-[var(--primary)]
                      "
                    >
                      Total + Pajak
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        font-bold
                        text-[var(--primary)]
                      "
                    >
                      {formatRupiah(
                        totalAmount,
                      )}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        <div
          className="
            h-px
            bg-[var(--border-soft)]
          "
        />

        {/* =================================================
            RECEIVER
        ================================================= */}

        <section className="space-y-4">
          <div
            className="
              flex
              items-center
              gap-3
            "
          >
            <div
              className="
                flex
                h-8
                w-8
                items-center
                justify-center
                rounded-lg
                bg-[var(--surface-soft)]
                text-[var(--text-soft)]
              "
            >
              <UserRound size={15} />
            </div>

            <div>
              <h3
                className="
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                Penerima Dana
              </h3>

              <p
                className="
                  mt-0.5
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Informasi pihak yang menerima
                pembayaran.
              </p>
            </div>
          </div>

          <div
            className="
              grid
              gap-5
              md:grid-cols-3
            "
          >
            <DatePicker
              label="Tanggal Dibutuhkan"
              value={value.needed_date}
              minDate={new Date()}
              onChange={(next) => update("needed_date", next || "")}
              placeholder="Pilih tanggal"
              helperText="Tanggal saat dana diperlukan."
              icon={<CalendarDays size={16} />}
            />

            <TextInput
              label="Nama Penerima Dana"
              value={
                value.receiver_name
              }
              onChange={(
                nextValue,
              ) =>
                update(
                  "receiver_name",
                  extractValue(
                    nextValue,
                  ),
                )
              }
              placeholder="Nama penerima"
            />

            <TextInput
              label="No. HP Penerima"
              value={
                value.receiver_phone
              }
              onChange={(
                nextValue,
              ) =>
                update(
                  "receiver_phone",
                  extractValue(
                    nextValue,
                  ),
                )
              }
              placeholder="Nomor telepon"
            />

            {/* PAYMENT METHOD */}

            <div>
              <label
                className="
                  text-sm
                  font-medium
                  text-[var(--fg)]
                "
              >
                Metode Pembayaran
              </label>

              <div
                className="
                  mt-2
                  flex
                  min-h-10
                  items-center
                  gap-5
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-3
                  py-2
                "
              >
                <CheckboxFilterItem
                  label="Cash"
                  checked={
                    value.payment_method ===
                    "cash"
                  }
                  onChange={() =>
                    update(
                      "payment_method",
                      "cash",
                    )
                  }
                />

                <CheckboxFilterItem
                  label="Transfer"
                  checked={
                    value.payment_method ===
                    "transfer"
                  }
                  onChange={() =>
                    update(
                      "payment_method",
                      "transfer",
                    )
                  }
                />
              </div>
            </div>
          </div>
        </section>

        {/* =================================================
            TRANSFER DETAIL
        ================================================= */}

        {value.payment_method ===
          "transfer" && (
          <>
            <div
              className="
                h-px
                bg-[var(--border-soft)]
              "
            />

            <section className="space-y-4">
              <div
                className="
                  flex
                  items-center
                  gap-3
                "
              >
                <div
                  className="
                    flex
                    h-8
                    w-8
                    items-center
                    justify-center
                    rounded-lg
                    bg-[var(--info)]/10
                    text-[var(--info)]
                  "
                >
                  <Banknote size={15} />
                </div>

                <div>
                  <h3
                    className="
                      text-sm
                      font-bold
                      text-[var(--fg)]
                    "
                  >
                    Detail Rekening
                  </h3>

                  <p
                    className="
                      mt-0.5
                      text-[10px]
                      text-[var(--text-soft)]
                    "
                  >
                    Rekening tujuan pembayaran.
                  </p>
                </div>
              </div>

              <div
                className="
                  grid
                  gap-5
                  md:grid-cols-3
                "
              >
                <TextInput
                  label="Nama Bank"
                  value={
                    value.bank_name
                  }
                  onChange={(
                    nextValue,
                  ) =>
                    update(
                      "bank_name",
                      extractValue(
                        nextValue,
                      ),
                    )
                  }
                  placeholder="Nama bank"
                />

                <TextInput
                  label="No. Rekening"
                  value={
                    value.bank_account
                  }
                  onChange={(
                    nextValue,
                  ) =>
                    update(
                      "bank_account",
                      extractValue(
                        nextValue,
                      ),
                    )
                  }
                  placeholder="Nomor rekening"
                />

                <TextInput
                  label="Atas Nama Rekening"
                  value={
                    value.bank_account_name
                  }
                  onChange={(
                    nextValue,
                  ) =>
                    update(
                      "bank_account_name",
                      extractValue(
                        nextValue,
                      ),
                    )
                  }
                  placeholder="Nama pemilik rekening"
                />
              </div>
            </section>
          </>
        )}

        <div
          className="
            h-px
            bg-[var(--border-soft)]
          "
        />

        {/* =================================================
            DESCRIPTION & DOCUMENT
        ================================================= */}

        <section className="space-y-4">
          <div
            className="
              flex
              items-center
              gap-3
            "
          >
            <div
              className="
                flex
                h-8
                w-8
                items-center
                justify-center
                rounded-lg
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              "
            >
              <FileText size={15} />
            </div>

            <div>
              <h3
                className="
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                Keterangan & Dokumen
              </h3>

              <p
                className="
                  mt-0.5
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Jelaskan kebutuhan dan lampirkan
                bukti pendukung.
              </p>
            </div>
          </div>

          <div
            className="
              grid
              items-stretch
              gap-5
              md:grid-cols-2
            "
          >
            <div
              className="
                min-h-[170px]
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]/35
                p-1
              "
            >
              <TextAreaInput
                label="Keterangan Kebutuhan"
                value={
                  value.description
                }
                onChange={(
                  nextValue: unknown,
                ) =>
                  update(
                    "description",
                    extractValue(
                      nextValue,
                    ),
                  )
                }
                placeholder="Jelaskan kebutuhan dana, tujuan pembayaran, atau informasi penting lainnya..."
              />
            </div>

            <div
              className="
                min-h-[170px]
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]/35
                p-1
              "
            >
              <UploadDocumentField
                label="Dokumen Pendukung"
                onChange={(
                  event: any,
                ) => {
                  const file =
                    event?.target
                      ?.files?.[0] ??
                    null;

                  update(
                    "attachment",
                    file,
                  );
                }}
              />
            </div>
          </div>
        </section>

        {/* =================================================
            SUBMIT
        ================================================= */}

        <div
          className="
            flex
            flex-col
            gap-4
            border-t
            border-[var(--border-soft)]
            pt-6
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
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Total Pengajuan
            </p>

            <p
              className="
                mt-1
                text-xl
                font-bold
                text-[var(--primary)]
              "
            >
              {formatRupiah(
                totalAmount,
              )}
            </p>

            {value.use_tax &&
              selectedTaxType && (
                <p
                  className="
                    mt-0.5
                    text-[9px]
                    text-[var(--text-soft)]
                  "
                >
                  Termasuk pajak{" "}
                  {selectedTaxType.code}{" "}
                  {selectedTaxType.rate}% sebesar{" "}
                  {formatRupiah(
                    taxAmount,
                  )}
                </p>
              )}

            <p
              className="
                mt-1
                text-[9px]
                text-[var(--text-soft)]
              "
            >
              Pengajuan akan diproses sesuai
              alur persetujuan perusahaan.
            </p>
          </div>

        </div>
      </div>
    </GlassCard>
  );
}
