"use client";

//====================================================================
// apps\web\shared\unit-features\penjualan\components\payment\QrisPayment.tsx
//====================================================================

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Check,
  Clock3,
  CreditCard,
  Landmark,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import QuickAction from "@/components/ui/buttons/QuickAction";

import {
  useTheme,
} from "@/components/ui/theme";

import PaymentSummary from "./PaymentSummary";
import PaymentBackButton from "./PaymentBackButton";

import type {
  Payment,
  PaymentMode,
  PaymentQr,
  PaymentStatus,
} from "../../types/payment";

/* =====================================================
   PROPS
===================================================== */

interface QrisPaymentProps {
  total: number;

  dpInitial?: number;
  creditLimit?: number;

  cashAccountId: string;

  cashAccount: {
    id: string;
    bank_name?: string | null;
    account_name: string;
    account_number?: string | null;
    account_holder_name?: string | null;
    bank_logo?: string | null;
  };

  qr?: PaymentQr | null;

  loading?: boolean;

  onBack: () => void;

  onGenerateQr: (
    payMode: PaymentMode,
    amount: number,
  ) => Promise<PaymentQr>;

  onCheckStatus: () => Promise<
    PaymentStatus | null
  >;

  onSubmit: (
    payment: Payment,
  ) => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function QrisPayment({
  total,
  dpInitial = 0,
  creditLimit = 0,
  cashAccountId,
  cashAccount,
  qr,
  loading = false,
  onBack,
  onGenerateQr,
  onCheckStatus,
  onSubmit,
}: QrisPaymentProps) {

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
    dp,
    setDp,
  ] = useState(
    dpInitial,
  );

  const [
    checking,
    setChecking,
  ] = useState(false);

  /* =====================================================
     SYNC INITIAL DP
  ===================================================== */

  useEffect(() => {

    setDp(
      dpInitial,
    );

  }, [
    dpInitial,
  ]);

  /* =====================================================
     PAYABLE
  ===================================================== */

  const payable =
    useMemo(() => {

      return payMode === "full"
        ? total
        : Math.min(
            Math.max(dp, 0),
            total,
          );

    }, [
      total,
      dp,
      payMode,
    ]);

  /* =====================================================
     REMAINING
  ===================================================== */

  const remaining =
    useMemo(() => {

      return Math.max(
        total - payable,
        0,
      );

    }, [
      total,
      payable,
    ]);

  /* =====================================================
     VALIDATION
  ===================================================== */

  const validDp =
    payMode === "full" ||
    (
      dp > 0 &&
      dp <= total
    );

  const canGenerate =
    payMode === "full"
      ? !loading
      : dp > 0 &&
        dp <= total &&
        total - dp <= creditLimit &&
        !loading;

  /* =====================================================
     GENERATE QR
  ===================================================== */

  const handleGenerateQr =
    async () => {

      if (!canGenerate) {
        return;
      }

      await onGenerateQr(
        payMode,
        payable,
      );
    };

  /* =====================================================
     CHECK PAYMENT
  ===================================================== */

  const handleCheckPayment =
    async () => {

      if (
        !qr ||
        checking
      ) {
        return;
      }

      try {

        setChecking(true);

        const status =
          await onCheckStatus();

        if (
          status?.status !==
          "paid"
        ) {
          return;
        }

        onSubmit({

          method: "QRIS",

          payMode,

          paid: payable,

          total,

          remaining,

          cash_account_id:
            cashAccountId,

          payment_channel:
            "QRIS",

        });

      } finally {

        setChecking(false);

      }
    };

  return (

    <div
      className="
        relative
        space-y-4
      "
    >

      {/* =================================================
          AMBIENT GLOW
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -right-20
          -top-20
          h-48
          w-48
          rounded-full
          opacity-[0.06]
          blur-3xl
        "
        style={{
          background:
            palette.primary,
        }}
      />


      {/* =================================================
          PAYMENT MODE
      ================================================= */}

      {creditLimit > 0 && (
        <div
          className="
            relative
            grid
            grid-cols-2
            gap-3
          "
        >

          {/* FULL */}

          <div
            className="
              relative
              overflow-hidden
              rounded-2xl
            "
          >

            <QuickAction
              label="Bayar Lunas"
              icon={CreditCard}
              onClick={() =>
                setPayMode(
                  "full",
                )
              }
              className={`
                w-full
                min-h-[72px]
                rounded-2xl
                border
                transition-all
                duration-200

                ${
                  payMode === "full"
                    ? `
                      border-[var(--primary)]
                      bg-[var(--brand-primary-soft)]
                      text-[var(--primary)]
                      shadow-sm
                    `
                    : `
                      border-[var(--border-soft)]
                      bg-[var(--card)]
                      text-[var(--fg)]

                      hover:border-[var(--primary)]
                      hover:bg-[var(--brand-primary-soft)]
                    `
                }
              `}
            />

            {payMode === "full" && (
              <span
                className="
                  pointer-events-none
                  absolute
                  right-2
                  top-2
                  flex
                  h-5
                  w-5
                  items-center
                  justify-center
                  rounded-full
                  text-white
                "
                style={{
                  background:
                    palette.primary,
                }}
              >
                <Check
                  size={11}
                  strokeWidth={3}
                />
              </span>
            )}

          </div>


          {/* DP */}

          <div
            className="
              relative
              overflow-hidden
              rounded-2xl
            "
          >

            <QuickAction
              label="DP"
              icon={Clock3}
              onClick={() =>
                setPayMode(
                  "dp",
                )
              }
              className={`
                w-full
                min-h-[72px]
                rounded-2xl
                border
                transition-all
                duration-200

                ${
                  payMode === "dp"
                    ? `
                      border-[var(--primary)]
                      bg-[var(--brand-primary-soft)]
                      text-[var(--primary)]
                      shadow-sm
                    `
                    : `
                      border-[var(--border-soft)]
                      bg-[var(--card)]
                      text-[var(--fg)]

                      hover:border-[var(--primary)]
                      hover:bg-[var(--brand-primary-soft)]
                    `
                }
              `}
            />

            {payMode === "dp" && (
              <span
                className="
                  pointer-events-none
                  absolute
                  right-2
                  top-2
                  flex
                  h-5
                  w-5
                  items-center
                  justify-center
                  rounded-full
                  text-white
                "
                style={{
                  background:
                    palette.primary,
                }}
              >
                <Check
                  size={11}
                  strokeWidth={3}
                />
              </span>
            )}

          </div>

        </div>
      )}


      {/* =================================================
          DP INPUT
      ================================================= */}

      {payMode === "dp" && (

        <div
          className="
            relative
            overflow-hidden
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-3
          "
        >

          <div
            className="
              mb-2
              flex
              items-center
              justify-between
            "
          >

            <div className="flex items-center gap-2">

              <div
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
                    `${palette.primary}12`,
                  color:
                    palette.primary,
                }}
              >
                <CreditCard
                  size={13}
                />
              </div>

              <span
                className="
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--fg)]
                "
              >
                Nominal DP
              </span>

            </div>

            <span
              className="
                text-[9px]
                text-[var(--text-soft)]
              "
            >
              Maks. {formatRupiahSafe(total)}
            </span>

          </div>

          <input
            type="text"
            inputMode="numeric"
            placeholder="Masukkan nominal DP"
            value={
              dp
                ? dp.toLocaleString(
                    "id-ID",
                  )
                : ""
            }
            onChange={(
              e,
            ) => {

              const value =
                Number(
                  e.target.value.replace(
                    /\D/g,
                    "",
                  ),
                );

              setDp(
                Math.min(
                  value,
                  total,
                ),
              );

            }}
            aria-invalid={
              !validDp
            }
            className="
              h-14
              w-full
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
              px-4
              text-right
              text-xl
              font-bold
              text-[var(--fg)]
              outline-none
              transition-all

              placeholder:text-[var(--text-soft)]

              focus:border-[var(--primary)]
              focus:ring-2
              focus:ring-[var(--primary)]/10

              aria-[invalid=true]:border-[var(--danger)]
            "
          />

          {!validDp && (
            <p
              className="
                mt-2
                text-[10px]
                font-medium
                text-[var(--danger)]
              "
            >
              Nominal DP harus lebih dari 0
              dan tidak boleh melebihi total tagihan.
            </p>
          )}

        </div>

      )}

      {/* =================================================
          QR GENERATOR
      ================================================= */}

      <ActionButton
        type="button"
        fullWidth
        loading={loading}
        disabled={!canGenerate}
        onClick={
          handleGenerateQr
        }
        className="
          h-12
          rounded-2xl
          font-bold
          shadow-md
          transition-all
          hover:-translate-y-0.5
          hover:shadow-lg
        "
      >

        {!loading && (
          <QrCode
            size={17}
          />
        )}

        {loading
          ? "Membuat QRIS..."
          : "Generate QRIS"
        }

      </ActionButton>


      {/* =================================================
          QR DISPLAY
      ================================================= */}

      <div
        className="
          relative
          flex
          justify-center
          overflow-hidden
          rounded-[24px]
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
        "
      >

        <div
          className="
            absolute
            left-4
            right-4
            top-3
            flex
            items-center
            justify-between
          "
        >

          <div className="flex items-center gap-2">

            <QrCode
              size={14}
              style={{
                color:
                  palette.primary,
              }}
            />

            <span
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              QRIS Payment
            </span>

          </div>

          {qr && (

            <span
              className="
                flex
                items-center
                gap-1
                text-[9px]
                font-semibold
              "
              style={{
                color:
                  palette.success,
              }}
            >
              <Check
                size={11}
              />
              Siap
            </span>

          )}

        </div>


        <div
          className="
            relative
            mt-7
            flex
            h-64
            w-64
            items-center
            justify-center
            overflow-hidden
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-white
            shadow-inner
          "
        >

          {loading ? (

            <div
              className="
                flex
                flex-col
                items-center
                justify-center
                gap-3
                text-center
              "
            >

              <div
                className="
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-2xl
                "
                style={{
                  background:
                    `${palette.primary}12`,
                  color:
                    palette.primary,
                }}
              >
                <QrCode
                  size={23}
                  className="animate-pulse"
                />
              </div>

              <div>

                <p
                  className="
                    text-xs
                    font-bold
                    text-zinc-800
                  "
                >
                  Membuat QRIS
                </p>

                <p
                  className="
                    mt-1
                    text-[10px]
                    text-zinc-500
                  "
                >
                  Mohon tunggu...
                </p>

              </div>

            </div>

          ) : qr ? (

            <img
              src={qr.qrImage}
              alt="QRIS pembayaran"
              className="
                h-full
                w-full
                object-contain
                p-2
              "
            />

          ) : (

            <div
              className="
                flex
                flex-col
                items-center
                justify-center
                gap-2
                px-6
                text-center
              "
            >

              <QrCode
                size={34}
                className="
                  text-[var(--text-soft)]
                  opacity-50
                "
              />

              <p
                className="
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                QR belum dibuat
              </p>

              <p
                className="
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Generate QRIS untuk menampilkan kode pembayaran.
              </p>

            </div>

          )}

        </div>

      </div>


      {/* =================================================
          SUMMARY
      ================================================= */}

      <PaymentSummary
        total={total}
        paid={payable}
        remaining={remaining}
      />


      {/* =================================================
          SECURITY INFO
      ================================================= */}

      <div
        className="
          flex
          items-center
          gap-2.5
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-3
          py-2.5
        "
      >

        <ShieldCheck
          size={15}
          style={{
            color:
              palette.success,
          }}
        />

        <p
          className="
            text-[9px]
            leading-4
            text-[var(--text-soft)]
          "
        >
          Pastikan pembayaran telah diterima sebelum menyelesaikan transaksi.
        </p>

      </div>


      {/* =================================================
          ACTIONS
      ================================================= */}

      <div
        className="
          flex
          items-center
          justify-between
          gap-3
        "
      >

        <PaymentBackButton
          onClick={
            onBack
          }
        />

        <ActionButton
          type="button"
          className="
            h-12
            flex-1
            rounded-2xl
            font-bold
          "
          disabled={
            !qr ||
            checking
          }
          loading={
            checking
          }
          onClick={
            handleCheckPayment
          }
        >

          {!checking && (
            <Check
              size={16}
              strokeWidth={2.5}
            />
          )}

          {checking
            ? "Memeriksa..."
            : "Cek Pembayaran"
          }

        </ActionButton>

      </div>


      {/* =================================================
          FOOTER
      ================================================= */}

      <div
        className="
          flex
          items-center
          justify-center
          gap-1.5
          pt-0.5
          text-center
          text-[8px]
          font-medium
          uppercase
          tracking-[0.12em]
          text-[var(--text-soft)]
        "
      >

        <Sparkles
          size={10}
          style={{
            color:
              palette.accent,
          }}
        />

        Pembayaran Aman & Terverifikasi

      </div>

    </div>
  );
}

/* =====================================================
   SAFE RUPIAH FORMATTER
===================================================== */

function formatRupiahSafe(
  value: number,
): string {

  return `Rp ${value.toLocaleString(
    "id-ID",
  )}`;
}