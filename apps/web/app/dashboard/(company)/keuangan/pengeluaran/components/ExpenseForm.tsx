//===================================================================
// apps\web\app\dashboard\(company)\keuangan\pengeluaran\components\ExpenseForm.tsx
//===================================================================

"use client";

import {
  AlertCircle,
  CheckCircle2,
  Receipt,
  Upload,
  Wallet,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";

/* =====================================================
   TYPES
===================================================== */

export type ExpenseFormMode =
  | "request"
  | "direct";

export type ExpenseFormValues = {
  date: string;

  cash_account_id: string;

  payment_method_code: string;

  description: string;

  reference_no: string;

  amount: number;

  payment_proof: File | null;
};

export type ExpenseSelectOption = {
  label: string;
  value: string;
};

export type ExpenseFormProps = {
  mode?: ExpenseFormMode;

  value: ExpenseFormValues;

  cashAccounts: ExpenseSelectOption[];

  paymentMethods: ExpenseSelectOption[];

  cashBalance: number;

  maxAmount: number;

  loading?: boolean;

  submitting?: boolean;

  onChange: (
    value: ExpenseFormValues,
  ) => void;

  onSubmit: () => void;

  onCancel: () => void;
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
): string => {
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

  if (
    value &&
    typeof value === "object" &&
    "value" in value
  ) {
    return String(
      (
        value as {
          value?: unknown;
        }
      ).value ?? "",
    );
  }

  return String(value ?? "");
};

const extractSelectValue = (
  value: unknown,
): string => {
  if (
    Array.isArray(value)
  ) {
    return String(
      value[0] ?? "",
    );
  }

  return extractValue(value);
};

/* =====================================================
   COMPONENT
===================================================== */

export default function ExpenseForm({
  mode = "direct",
  value,
  cashAccounts,
  paymentMethods,
  cashBalance,
  maxAmount,
  loading = false,
  submitting = false,
  onChange,
  onSubmit,
  onCancel,
}: ExpenseFormProps) {
  /* ===================================================
     CURRENT VALUES
  =================================================== */

  const amount =
    Number(value.amount) || 0;

  const safeCashBalance =
    Number(cashBalance) || 0;

  const safeMaxAmount =
    Math.max(
      Number(maxAmount) || 0,
      0,
    );

  const exceedsCash =
    amount > safeCashBalance;

  const exceedsBudget =
    amount > safeMaxAmount;

  const hasCashAccount =
    Boolean(
      value.cash_account_id,
    );

  const hasPaymentMethod =
    Boolean(
      value.payment_method_code,
    );

  const hasDate =
    Boolean(value.date);

  /*
   * Nominal wajib lebih dari 0.
   *
   * maxAmount tetap menjadi batas
   * anggaran baik untuk mode request
   * maupun direct.
   */
  const canSubmit =
    !loading &&
    !submitting &&
    hasDate &&
    hasCashAccount &&
    hasPaymentMethod &&
    amount > 0 &&
    !exceedsCash &&
    !exceedsBudget;

  const amountDisplay =
    amount > 0
      ? amount.toLocaleString(
          "id-ID",
        )
      : "";

  /* ===================================================
     UPDATE FORM
  =================================================== */

  const update = <
    K extends keyof ExpenseFormValues,
  >(
    key: K,
    nextValue: ExpenseFormValues[K],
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

    update(
      "amount",
      Number(raw) || 0,
    );
  };

  /* ===================================================
     MODE LABEL
  =================================================== */

  const isRequestMode =
    mode === "request";

  const modeLabel =
    isRequestMode
      ? "Pembayaran Permintaan Dana"
      : "Pengeluaran Langsung";

  const modeDescription =
    isRequestMode
      ? "Lengkapi pembayaran dari permintaan dana yang telah disetujui."
      : "Catat pengeluaran kas secara langsung tanpa melalui permintaan dana.";

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <GlassCard className="space-y-6">
      {/* =================================================
          HEADER
      ================================================= */}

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
          <Receipt size={18} />
        </div>

        <div className="min-w-0">
          <p
            className="
              text-[9px]
              font-bold
              uppercase
              tracking-[0.15em]
              text-[var(--primary)]
            "
          >
            {modeLabel}
          </p>

          <h2
            className="
              mt-1
              text-base
              font-bold
              text-[var(--fg)]
              sm:text-lg
            "
          >
            Pencatatan Kas Keluar
          </h2>

          <p
            className="
              mt-1
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
          >
            {modeDescription}
          </p>
        </div>
      </div>

      {/* =================================================
          MODE BADGE
      ================================================= */}

      <div
        className="
          flex
          items-center
          gap-2
          rounded-2xl
          border
          border-[var(--primary)]/20
          bg-[var(--brand-primary-soft)]
          px-4
          py-3
        "
      >
        <CheckCircle2
          size={16}
          className="
            shrink-0
            text-[var(--primary)]
          "
        />

        <div>
          <p
            className="
              text-xs
              font-bold
              text-[var(--fg)]
            "
          >
            {isRequestMode
              ? "Sumber: Permintaan Dana"
              : "Sumber: Pengeluaran Langsung"}
          </p>

          <p
            className="
              mt-0.5
              text-[10px]
              text-[var(--text-soft)]
            "
          >
            {isRequestMode
              ? "Data transaksi berasal dari permintaan dana yang telah disetujui."
              : "Transaksi dicatat langsung oleh admin dan tetap mengikuti kontrol kas serta anggaran."}
          </p>
        </div>
      </div>

      {/* =================================================
          DATE + PAYMENT METHOD
      ================================================= */}

      <div
        className="
          grid
          gap-5
          md:grid-cols-2
        "
      >
        <DatePicker
          label="Tanggal Pembayaran"
          value={value.date}
          onChange={(
            nextValue: any,
          ) =>
            update(
              "date",
              String(
                nextValue ?? "",
              ),
            )
          }
        />

        <SearchableSelect
          label="Metode Pembayaran"
          value={
            value.payment_method_code
          }
          onChange={(
            nextValue: any,
          ) => {
            const selected =
              extractSelectValue(
                nextValue,
              );

            update(
              "payment_method_code",
              selected,
            );
          }}
          options={paymentMethods}
          placeholder="Pilih metode pembayaran"
          disabled={loading}
        />
      </div>

      {/* =================================================
          CASH ACCOUNT
      ================================================= */}

      <section className="space-y-3">
        <div
          className="
            flex
            items-center
            gap-2
          "
        >
          <Wallet
            size={15}
            className="
              text-[var(--primary)]
            "
          />

          <h3
            className="
              text-sm
              font-bold
              text-[var(--fg)]
            "
          >
            Sumber Dana
          </h3>
        </div>

        <SearchableSelect
          label="Akun Kas"
          value={
            value.cash_account_id
          }
          onChange={(
            nextValue: any,
          ) => {
            const selected =
              extractSelectValue(
                nextValue,
              );

            update(
              "cash_account_id",
              selected,
            );
          }}
          options={cashAccounts}
          placeholder="Pilih akun kas"
          disabled={loading}
        />

        {hasCashAccount && (
          <div
            className="
              flex
              items-center
              justify-between
              gap-4
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-4
              py-3
            "
          >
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
                Saldo Akun Kas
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
                  safeCashBalance,
                )}
              </p>
            </div>

            {exceedsCash ? (
              <AlertCircle
                size={18}
                className="
                  text-[var(--danger)]
                "
              />
            ) : (
              <CheckCircle2
                size={18}
                className="
                  text-[var(--success)]
                "
              />
            )}
          </div>
        )}
      </section>

      {/* =================================================
          AMOUNT
      ================================================= */}

      <section className="space-y-4">
        <div
          className="
            grid
            gap-5
            md:grid-cols-2
          "
        >
          <div>
            <TextInput
              label="Nominal Pengeluaran"
              prefix="Rp"
              value={
                amountDisplay
              }
              onChange={
                handleAmountChange
              }
              placeholder="0"
            />

            <p
              className="
                mt-2
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Maksimal sesuai sisa pagu:
              {" "}
              <strong
                className="
                  text-[var(--fg)]
                "
              >
                {formatRupiah(
                  safeMaxAmount,
                )}
              </strong>
            </p>
          </div>

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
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
              Status Nominal
            </p>

            <p
              className={`
                mt-2
                text-sm
                font-bold
                ${
                  exceedsBudget ||
                  exceedsCash
                    ? "text-[var(--danger)]"
                    : amount > 0
                      ? "text-[var(--success)]"
                      : "text-[var(--text-soft)]"
                }
              `}
            >
              {exceedsBudget
                ? "Melebihi Sisa Pagu"
                : exceedsCash
                  ? "Saldo Kas Tidak Mencukupi"
                  : amount > 0
                    ? "Nominal Valid"
                    : "Belum Diisi"}
            </p>
          </div>
        </div>
      </section>

      {/* =================================================
          DESCRIPTION
      ================================================= */}

      <section className="space-y-4">
        <TextInput
          label="No. Bukti / Referensi"
          value={
            value.reference_no
          }
          onChange={(
            nextValue: any,
          ) =>
            update(
              "reference_no",
              extractValue(
                nextValue,
              ),
            )
          }
          placeholder="Nomor bukti pembayaran / referensi"
        />

        <TextAreaInput
          label="Keterangan Pengeluaran"
          value={
            value.description
          }
          onChange={(
            nextValue: any,
          ) =>
            update(
              "description",
              extractValue(
                nextValue,
              ),
            )
          }
          placeholder="Keterangan transaksi pembayaran..."
        />
      </section>

      {/* =================================================
          PAYMENT PROOF
      ================================================= */}

      <section className="space-y-3">
        <div
          className="
            flex
            items-center
            gap-2
          "
        >
          <Upload
            size={15}
            className="
              text-[var(--primary)]
            "
          />

          <div>
            <h3
              className="
                text-sm
                font-bold
                text-[var(--fg)]
              "
            >
              Bukti Pembayaran
            </h3>

            <p
              className="
                mt-0.5
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Upload bukti transfer,
              kuitansi, atau bukti
              pembayaran lainnya.
            </p>
          </div>
        </div>

        <UploadDocumentField
          label="Bukti Pembayaran"
          onChange={(
            event: any,
          ) => {
            const file =
              event?.target
                ?.files?.[0] ??
              null;

            update(
              "payment_proof",
              file,
            );
          }}
        />

        {value.payment_proof && (
          <div
            className="
              rounded-xl
              border
              border-[var(--success)]/20
              bg-[var(--success)]/5
              px-3
              py-2
            "
          >
            <p
              className="
                text-xs
                font-semibold
                text-[var(--success)]
              "
            >
              {
                value
                  .payment_proof
                  .name
              }
            </p>
          </div>
        )}
      </section>

      {/* =================================================
          VALIDATION
      ================================================= */}

      {(exceedsCash ||
        exceedsBudget) && (
        <div
          className="
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-[var(--danger)]/25
            bg-[var(--danger)]/5
            px-4
            py-3
          "
        >
          <AlertCircle
            size={17}
            className="
              mt-0.5
              shrink-0
              text-[var(--danger)]
            "
          />

          <div>
            <p
              className="
                text-xs
                font-bold
                text-[var(--danger)]
              "
            >
              Transaksi belum dapat
              disimpan
            </p>

            <p
              className="
                mt-1
                text-[10px]
                leading-4
                text-[var(--text-soft)]
              "
            >
              {exceedsCash
                ? "Saldo akun kas tidak mencukupi."
                : "Nominal pengeluaran melebihi sisa pagu anggaran."}
            </p>
          </div>
        </div>
      )}

      {/* =================================================
          ACTIONS
      ================================================= */}

      <div
        className="
          flex
          flex-col-reverse
          gap-3
          border-t
          border-[var(--border-soft)]
          pt-5
          sm:flex-row
          sm:justify-end
        "
      >
        <ActionButton
          variant="outline"
          onClick={onCancel}
          disabled={submitting}
        >
          Batal
        </ActionButton>

        <ActionButton
          variant="primary"
          onClick={onSubmit}
          disabled={!canSubmit}
          loading={submitting}
        >
          Simpan Pengeluaran
        </ActionButton>
      </div>
    </GlassCard>
  );
}