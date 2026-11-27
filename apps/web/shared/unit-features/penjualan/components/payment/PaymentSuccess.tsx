"use client";

//====================================================================
// apps\web\shared\unit-features\penjualan\components\payment\PaymentSuccess.tsx
//====================================================================

import {
  Check,
  CheckCircle2,
  FileText,
  Home,
  Printer,
  Receipt,
  Sparkles,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";

import {
  useTheme,
} from "@/components/ui/theme";

import {
  formatRupiah,
} from "../../utils/currency";

import type {
  PaymentMethod,
} from "../../types/payment";

/* =====================================================
   PROPS
===================================================== */

interface PaymentSuccessProps {
  total: number;

  paid: number;

  change?: number;

  method: PaymentMethod;

  invoiceNumber?: string;

  onPrint?: () => void;

  onInvoice?: () => void;

  onFinish: () => void;
}

/* =====================================================
   METHOD LABEL
===================================================== */
const METHOD_LABELS: Record<PaymentMethod, string> = {
  KAS: "Kas",
  BANK: "Transfer",
  "E-WALLET": "E-Wallet",
  QRIS: "QRIS",
  VA: "Virtual Account",
};

/* =====================================================
   COMPONENT
===================================================== */

export default function PaymentSuccess({
  total,
  paid,
  change = 0,
  method,
  invoiceNumber,
  onPrint,
  onInvoice,
  onFinish,
}: PaymentSuccessProps) {

  const {
    palette,
  } = useTheme();

  return (

    <div
      className="
        relative
        flex
        flex-col
        items-center
        overflow-hidden
        rounded-[28px]
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        p-5
        shadow-sm
        sm:p-6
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
          -top-24
          left-1/2
          h-56
          w-56
          -translate-x-1/2
          rounded-full
          opacity-20
          blur-3xl
        "
        style={{
          background:
            palette.success,
        }}
      />

      {/* =================================================
          TOP ACCENT
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          left-1/2
          top-0
          h-0.5
          w-1/2
          -translate-x-1/2
          rounded-full
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              ${palette.success},
              transparent
            )
          `,
        }}
      />


      {/* =================================================
          SUCCESS ICON
      ================================================= */}

      <div
        className="
          relative
          z-10
          flex
          h-24
          w-24
          items-center
          justify-center
          rounded-[30px]
          border
          shadow-xl
        "
        style={{
          borderColor:
            `${palette.success}30`,
          background:
            `${palette.success}10`,
          boxShadow:
            `0 18px 45px ${palette.success}18`,
        }}
      >

        <div
          className="
            flex
            h-16
            w-16
            items-center
            justify-center
            rounded-full
          "
          style={{
            background:
              palette.success,
            color:
              "#FFFFFF",
          }}
        >
          <CheckCircle2
            size={34}
            strokeWidth={2.2}
          />
        </div>

        {/* Sparkles */}

        <Sparkles
          aria-hidden="true"
          size={15}
          className="
            absolute
            -right-1
            -top-1
          "
          style={{
            color:
              palette.accent,
          }}
        />

      </div>


      {/* =================================================
          TITLE
      ================================================= */}

      <div
        className="
          relative
          z-10
          mt-5
          text-center
        "
      >

        <div
          className="
            mb-2
            inline-flex
            items-center
            gap-1.5
            rounded-full
            border
            px-2.5
            py-1
            text-[8px]
            font-bold
            uppercase
            tracking-[0.16em]
          "
          style={{
            borderColor:
              `${palette.success}30`,
            background:
              `${palette.success}0D`,
            color:
              palette.success,
          }}
        >
          <Check
            size={10}
            strokeWidth={3}
          />

          Berhasil

        </div>


        <h2
          className="
            text-2xl
            font-black
            tracking-tight
            text-[var(--fg)]
            sm:text-3xl
          "
        >
          Pembayaran Berhasil
        </h2>

        <p
          className="
            mt-1.5
            text-xs
            leading-5
            text-[var(--text-soft)]
          "
        >
          Transaksi berhasil disimpan dan pembayaran telah diterima.
        </p>

      </div>


      {/* =================================================
          TOTAL PAID
      ================================================= */}

      <div
        className="
          relative
          z-10
          mt-5
          w-full
          overflow-hidden
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
          text-center
        "
      >

        <p
          className="
            text-[9px]
            font-bold
            uppercase
            tracking-[0.16em]
            text-[var(--text-soft)]
          "
        >
          Total Transaksi
        </p>

        <p
          className="
            mt-1
            text-2xl
            font-black
            tracking-tight
            text-transparent
            bg-clip-text
          "
          style={{
            backgroundImage: `
              linear-gradient(
                135deg,
                ${palette.primary},
                ${palette.secondary}
              )
            `,
          }}
        >
          {formatRupiah(total)}
        </p>

      </div>


      {/* =================================================
          PAYMENT SUMMARY
      ================================================= */}

      <div
        className="
          relative
          z-10
          mt-4
          w-full
          overflow-hidden
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
        "
      >

        {/* Dibayar */}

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

          <div className="flex items-center gap-2.5">

            <span
              className="
                flex
                h-7
                w-7
                items-center
                justify-center
                rounded-lg
                bg-[var(--surface-soft)]
                text-[var(--text-soft)]
              "
            >
              <FileText size={13} />
            </span>

            <span
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              Dibayar
            </span>

          </div>

          <span
            className="
              text-sm
              font-bold
              text-[var(--fg)]
            "
          >
            {formatRupiah(paid)}
          </span>

        </div>


        {/* Kembalian */}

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
          style={{
            background:
              `${palette.success}08`,
          }}
        >

          <div className="flex items-center gap-2.5">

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
                  `${palette.success}15`,
                color:
                  palette.success,
              }}
            >
              <Check size={13} strokeWidth={3} />
            </span>

            <span
              className="
                text-xs
                font-semibold
              "
              style={{
                color:
                  palette.success,
              }}
            >
              Kembalian
            </span>

          </div>

          <span
            className="
              text-sm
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


        {/* Metode */}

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
            Metode Pembayaran
          </span>

          <span
            className="
              rounded-full
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-2.5
              py-1
              text-[9px]
              font-bold
              uppercase
              tracking-wider
              text-[var(--fg)]
            "
          >
            {METHOD_LABELS[method]}
          </span>

        </div>


        {/* Invoice */}

        {invoiceNumber && (

          <div
            className="
              flex
              items-center
              justify-between
              gap-4
              px-4
              py-3
            "
          >

            <div className="flex items-center gap-2.5">

              <Receipt
                size={14}
                className="text-[var(--text-soft)]"
              />

              <span
                className="
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                No. Invoice
              </span>

            </div>

            <span
              className="
                max-w-[55%]
                truncate
                font-mono
                text-[10px]
                font-semibold
                text-[var(--fg)]
              "
              title={invoiceNumber}
            >
              {invoiceNumber}
            </span>

          </div>

        )}

      </div>


      {/* =================================================
          DOCUMENT ACTIONS
      ================================================= */}

      <div
        className="
          relative
          z-10
          mt-4
          grid
          w-full
          grid-cols-2
          gap-3
        "
      >

        <ActionButton
          type="button"
          variant="ghost"
          disabled={!onPrint}
          className="
            flex
            h-11
            items-center
            justify-center
            gap-2
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            text-xs
            font-semibold
            text-[var(--fg)]
            transition-all
            hover:border-[var(--primary)]
            hover:text-[var(--primary)]
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
          onClick={
            onPrint
          }
        >
          <Printer size={15} />

          Cetak

        </ActionButton>


        <ActionButton
          type="button"
          variant="ghost"
          disabled={!onInvoice}
          className="
            flex
            h-11
            items-center
            justify-center
            gap-2
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            text-xs
            font-semibold
            text-[var(--fg)]
            transition-all
            hover:border-[var(--primary)]
            hover:text-[var(--primary)]
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
          onClick={
            onInvoice
          }
        >
          <Receipt size={15} />

          Invoice

        </ActionButton>

      </div>


      {/* =================================================
          FINISH
      ================================================= */}

      <ActionButton
        type="button"
        className="
          relative
          z-10
          mt-3
          flex
          h-12
          w-full
          items-center
          justify-center
          gap-2.5
          overflow-hidden
          rounded-2xl
          text-xs
          font-bold
          text-white
          shadow-lg
          transition-all
          duration-300
          hover:-translate-y-0.5
          hover:brightness-110
          hover:shadow-xl
          active:translate-y-0
          active:scale-[0.98]
        "
        style={{
          background:
            `linear-gradient(
              135deg,
              ${palette.primary},
              ${palette.secondary}
            )`,
        }}
        onClick={
          onFinish
        }
      >

        <span
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-0
            bg-gradient-to-r
            from-white/10
            via-white/20
            to-transparent
          "
        />

        <Home
          size={16}
          className="relative z-10"
        />

        <span className="relative z-10">
          Selesai
        </span>

      </ActionButton>

    </div>

  );
}

