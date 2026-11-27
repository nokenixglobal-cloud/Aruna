"use client";

//====================================================================
// apps\web\shared\unit-features\penjualan\components\payment\CashPayment.tsx
//====================================================================

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Banknote,
  Check,
  CircleDollarSign,
  CreditCard,
  Wallet,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import QuickAction from "@/components/ui/buttons/QuickAction";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import {
  formatRupiah,
} from "../../utils/currency";

import type {
  Payment,
  PaymentMode,
} from "../../types/payment";

import { useTheme } from "@/components/ui/theme";

/* =====================================================
   PROPS
===================================================== */

interface CashPaymentProps {
  total: number;
  dpInitial?: number;
  creditLimit?: number;

  onBack: () => void;

  onSubmit: (
    payment: Payment,
  ) => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function CashPayment({
  total,
  dpInitial = 0,
  creditLimit = 0,
  onBack,
  onSubmit,
}: CashPaymentProps) {

  const {
    palette,
  } = useTheme();

  const [
    payMode,
    setPayMode,
  ] = useState<PaymentMode>(
    "full",
  );

  const [
    cash,
    setCash,
  ] = useState(0);

  const [
    dp,
    setDp,
  ] = useState(
    dpInitial,
  );

  const [
    selectedCashAccount,
    setSelectedCashAccount,
  ] = useState<string | null>(null);

  /* ===================================================
     SYNC INITIAL DP
  =================================================== */

  useEffect(() => {

    setDp(
      dpInitial,
    );

  }, [
    dpInitial,
  ]);


  /* ===================================================
     CALCULATIONS
  =================================================== */

  const payable =
    useMemo(() => {

      return payMode ===
        "full"
        ? total
        : dp;

    }, [
      total,
      dp,
      payMode,
    ]);

  const remaining =
    useMemo(() => {

      return Math.max(
        total - dp,
        0,
      );

    }, [
      total,
      dp,
    ]);

  const change =
    useMemo(() => {

      return Math.max(
        cash - payable,
        0,
      );

    }, [
      cash,
      payable,
    ]);

  const canSubmit =
    selectedCashAccount !== null &&
    (
      payMode === "full"
        ? cash >= total
        : dp > 0 &&
          dp <= total &&
          total - dp <= creditLimit &&
          cash >= dp
    );

  /* ===================================================
     INPUT HANDLERS
  =================================================== */

  const handleCashChange = (
    value: string,
  ) => {

    const numericValue =
      Number(
        value.replace(
          /\D/g,
          "",
        ),
      );

    setCash(
      numericValue,
    );
  };

  const handleDpChange = (
    value: string,
  ) => {

    const numericValue =
      Number(
        value.replace(
          /\D/g,
          "",
        ),
      );

    setDp(
      Math.min(
        numericValue,
        total,
      ),
    );
  };

  /* ===================================================
     RENDER
  =================================================== */

  return (

    <div className="space-y-5">

      {/* =================================================
          PAYMENT MODE
      ================================================= */}

      {creditLimit > 0 && (

        <div className="space-y-3">

          <div className="flex items-center gap-2">

            <div
              className="
                flex
                h-8
                w-8
                items-center
                justify-center
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--brand-primary-soft)]
              "
              style={{
                color:
                  palette.primary,
              }}
            >
              <Wallet size={15} />
            </div>

            <div>

              <p
                className="
                  text-xs
                  font-bold
                  text-[var(--fg)]
                "
              >
                Metode Pembayaran
              </p>

              <p
                className="
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Pilih jenis pembayaran
              </p>

            </div>

          </div>

          <div className="grid grid-cols-2 gap-3">

            {/* =================================================
                FULL PAYMENT
            ================================================= */}

            <QuickAction
              label="Bayar Lunas"
              onClick={() =>
                setPayMode(
                  "full",
                )
              }
              className={
                payMode === "full"
                  ? `
                    !border-2
                    !border-[var(--primary)]
                    !bg-[var(--brand-primary-soft)]
                    !text-[var(--primary)]
                  `
                  : `
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    text-[var(--fg)]
                    hover:border-[var(--primary)]
                  `
              }
            />

            {/* =================================================
                DP
            ================================================= */}

            <QuickAction
              label="DP"
              onClick={() =>
                setPayMode(
                  "dp",
                )
              }
              className={
                payMode === "dp"
                  ? `
                    !border-2
                    !border-[var(--primary)]
                    !bg-[var(--brand-primary-soft)]
                    !text-[var(--primary)]
                  `
                  : `
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    text-[var(--fg)]
                    hover:border-[var(--primary)]
                  `
              }
            />

          </div>

        </div>

      )}

      {/* =================================================
          CASH ACCOUNT
      ================================================= */}

      <SearchableSelect
        label="Akun Kas"
        placeholder="Pilih akun kas"
        fetchUrl="/api/company/accounting/cash-accounts/cash-accounts"
        value={
          selectedCashAccount
        }
        onChange={(
          value,
        ) => {
          setSelectedCashAccount(
            value || null,
          );
        }}
        valueKey="id"
        labelKey="account_name"
        searchKeys={[
          "account_code",
          "account_name",
          "account_holder_name",
        ]}
        searchPlaceholder="Cari akun kas..."
        emptyMessage="Akun kas tidak ditemukan"
        icon={
          <Wallet size={18} />
        }
      />
      {/* =================================================
          DP INPUT
      ================================================= */}

      {payMode === "dp" && (

        <div className="space-y-2">

          <div className="flex items-center justify-between">

            <label
              htmlFor="cash-payment-dp"
              className="
                text-[10px]
                font-bold
                uppercase
                tracking-[0.15em]
                text-[var(--text-soft)]
              "
            >
              Nominal DP
            </label>

            <span
              className="
                text-[10px]
                font-medium
                text-[var(--text-muted)]
              "
            >
              Maks. {formatRupiah(total)}
            </span>

          </div>

          <div
            className="
              relative
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              transition-all
              focus-within:border-[var(--primary)]
              focus-within:ring-2
              focus-within:ring-[var(--brand-primary-soft)]
            "
          >

            <div
              className="
                pointer-events-none
                absolute
                left-4
                top-1/2
                flex
                -translate-y-1/2
                items-center
                justify-center
                text-[var(--primary)]
              "
            >
              <CreditCard size={19} />
            </div>

            <input
              id="cash-payment-dp"
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={
                dp
                  ? dp.toLocaleString(
                      "id-ID",
                    )
                  : ""
              }
              onChange={(
                event,
              ) =>
                handleDpChange(
                  event.target.value,
                )
              }
              className="
                h-16
                w-full
                bg-transparent
                px-12
                pr-4
                text-right
                text-2xl
                font-bold
                text-[var(--fg)]
                outline-none
                placeholder:text-[var(--text-muted)]
              "
            />

          </div>

        </div>

      )}


      {/* =================================================
          CASH INPUT
      ================================================= */}

      <div className="space-y-2">

        <div className="flex items-center justify-between">

          <label
            htmlFor="cash-payment-cash"
            className="
              text-[10px]
              font-bold
              uppercase
              tracking-[0.15em]
              text-[var(--text-soft)]
            "
          >
            Uang Diterima
          </label>

          {cash > 0 && (

            <span
              className="
                text-[10px]
                font-medium
                text-[var(--text-muted)]
              "
            >
              {cash >= payable
                ? "Pembayaran cukup"
                : `Kurang ${formatRupiah(
                    payable - cash,
                  )}`}
            </span>

          )}

        </div>


        <div
          className="
            relative
            overflow-hidden
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            shadow-sm
            transition-all
            focus-within:border-[var(--primary)]
            focus-within:ring-2
            focus-within:ring-[var(--brand-primary-soft)]
          "
        >

          {/* Accent line */}

          <span
            className="
              pointer-events-none
              absolute
              left-1/2
              top-0
              h-0.5
              w-1/3
              -translate-x-1/2
              rounded-full
              opacity-70
            "
            style={{
              background:
                `linear-gradient(
                  90deg,
                  transparent,
                  ${palette.primary},
                  transparent
                )`,
            }}
          />

          <div
            className="
              pointer-events-none
              absolute
              left-5
              top-1/2
              flex
              -translate-y-1/2
              items-center
              justify-center
              text-[var(--primary)]
            "
          >
            <Banknote size={22} />
          </div>

          <input
            id="cash-payment-cash"
            type="text"
            inputMode="numeric"
            placeholder="0"
            value={
              cash
                ? cash.toLocaleString(
                    "id-ID",
                  )
                : ""
            }
            onChange={(
              event,
            ) =>
              handleCashChange(
                event.target.value,
              )
            }
            className="
              h-20
              w-full
              bg-transparent
              px-14
              pr-5
              text-right
              text-4xl
              font-black
              tracking-tight
              text-[var(--fg)]
              outline-none
              placeholder:text-[var(--text-muted)]
            "
          />

        </div>

      </div>


      {/* =================================================
          PAYMENT SUMMARY
      ================================================= */}

      <div
        className="
          overflow-hidden
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
        "
      >

        {/* Total */}

        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-[var(--border-soft)]
            px-4
            py-3
          "
        >

          <div className="flex items-center gap-2">

            <CircleDollarSign
              size={15}
              className="text-[var(--text-soft)]"
            />

            <span
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              Yang harus dibayar
            </span>

          </div>

          <span
            className="
              text-sm
              font-bold
              text-[var(--fg)]
            "
          >
            {formatRupiah(payable)}
          </span>

        </div>


        {/* DP Details */}

        {payMode === "dp" && (

          <>

            <div
              className="
                flex
                items-center
                justify-between
                border-b
                border-[var(--border-soft)]
                px-4
                py-3
              "
            >

              <span
                className="
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Total transaksi
              </span>

              <span
                className="
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {formatRupiah(total)}
              </span>

            </div>


            <div
              className="
                flex
                items-center
                justify-between
                border-b
                border-[var(--border-soft)]
                px-4
                py-3
              "
            >

              <span
                className="
                  text-xs
                  font-semibold
                  text-[var(--warning)]
                "
              >
                Sisa pembayaran
              </span>

              <span
                className="
                  text-sm
                  font-bold
                  text-[var(--warning)]
                "
              >
                {formatRupiah(remaining)}
              </span>

            </div>

          </>

        )}


        {/* Change */}

        <div
          className="
            flex
            items-center
            justify-between
            px-4
            py-3.5
          "
          style={{
            background:
              change > 0
                ? `${palette.success}10`
                : "transparent",
          }}
        >

          <div className="flex items-center gap-2">

            <span
              className="
                flex
                h-7
                w-7
                items-center
                justify-center
                rounded-lg
              "
              style={{
                background:
                  `${palette.success}18`,
                color:
                  palette.success,
              }}
            >
              <Check size={14} strokeWidth={3} />
            </span>

            <span
              className="
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              Kembalian
            </span>

          </div>

          <span
            className="
              text-base
              font-black
            "
            style={{
              color:
                palette.success,
            }}
          >
            {formatRupiah(change)}
          </span>

        </div>

      </div>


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
          pt-4
          sm:flex-row
        "
      >

        <ActionButton
          variant="ghost"
          className="
            flex-1
            border
            border-[var(--border-soft)]
            text-[var(--fg)]
            hover:border-[var(--primary)]
            hover:text-[var(--primary)]
          "
          onClick={
            onBack
          }
        >
          Kembali
        </ActionButton>

        <ActionButton
          className="
            flex-1
            !bg-[var(--primary)]
            !text-[var(--primary-foreground)]
            shadow-lg
            transition-all
            hover:brightness-110
            active:scale-[0.98]
            disabled:cursor-not-allowed
            disabled:opacity-50
            disabled:shadow-none
          "
          disabled={!canSubmit}
          onClick={() =>
            onSubmit({
              method: "KAS",
              payMode,
              paid: cash,
              total,
              remaining:
                payMode === "full"
                  ? 0
                  : remaining,
              cash_account_id: selectedCashAccount,
            })
          }
        >
          {payMode === "full"
            ? "Bayar"
            : "Simpan DP"}
        </ActionButton>
      </div>

    </div>

  );
}

