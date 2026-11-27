"use client";

//====================================================================
// apps\web\shared\unit-features\penjualan\components\payment\PaymentSummary.tsx
//====================================================================

import {
  Banknote,
  CircleDollarSign,
  ReceiptText,
  WalletCards,
} from "lucide-react";

import { cn } from "@/lib/utils";

import {
  useTheme,
} from "@/components/ui/theme";

import {
  formatRupiah,
} from "../../utils/currency";

/* =====================================================
   PROPS
===================================================== */

interface PaymentSummaryProps {
  total: number;

  paid: number;

  remaining?: number;

  change?: number;

  className?: string;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function PaymentSummary({
  total,
  paid,
  remaining = 0,
  change = 0,
  className,
}: PaymentSummaryProps) {

  const {
    palette,
  } = useTheme();

  return (
    <div
      className={cn(
        `
          relative
          overflow-hidden
          rounded-[22px]
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          p-4
          shadow-sm
        `,
        className,
      )}
    >

      {/* =================================================
          AMBIENT ACCENT
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -right-12
          -top-12
          h-32
          w-32
          rounded-full
          opacity-[0.08]
          blur-2xl
        "
        style={{
          background:
            palette.primary,
        }}
      />


      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          relative
          mb-3
          flex
          items-center
          gap-2.5
        "
      >

        <div
          className="
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-xl
          "
          style={{
            background:
              `${palette.primary}12`,
            color:
              palette.primary,
          }}
        >
          <ReceiptText
            size={15}
            strokeWidth={2.2}
          />
        </div>

        <div>
          <p
            className="
              text-[10px]
              font-bold
              uppercase
              tracking-[0.14em]
              text-[var(--fg)]
            "
          >
            Ringkasan Pembayaran
          </p>

          <p
            className="
              mt-0.5
              text-[9px]
              text-[var(--text-soft)]
            "
          >
            Detail transaksi
          </p>
        </div>

      </div>


      {/* =================================================
          TOTAL
      ================================================= */}

      <div
        className="
          relative
          flex
          items-center
          justify-between
          rounded-xl
          bg-[var(--surface-soft)]
          px-3
          py-2.5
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
            Total Tagihan
          </span>

        </div>

        <span
          className="
            text-sm
            font-bold
            text-[var(--fg)]
          "
        >
          {formatRupiah(total)}
        </span>

      </div>


      {/* =================================================
          PAID
      ================================================= */}

      <div
        className="
          relative
          mt-2
          flex
          items-center
          justify-between
          px-3
          py-2
        "
      >

        <div className="flex items-center gap-2">

          <Banknote
            size={15}
            style={{
              color:
                palette.info,
            }}
          />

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
            font-semibold
          "
          style={{
            color:
              palette.info,
          }}
        >
          {formatRupiah(paid)}
        </span>

      </div>


      {/* =================================================
          REMAINING
      ================================================= */}

      {remaining > 0 && (

        <div
          className="
            relative
            mt-1
            flex
            items-center
            justify-between
            rounded-xl
            border
            px-3
            py-2.5
          "
          style={{
            borderColor:
              `${palette.warning}30`,
            background:
              `${palette.warning}08`,
          }}
        >

          <div className="flex items-center gap-2">

            <WalletCards
              size={15}
              style={{
                color:
                  palette.warning,
              }}
            />

            <span
              className="
                text-xs
                font-medium
              "
              style={{
                color:
                  palette.warning,
              }}
            >
              Sisa Pembayaran
            </span>

          </div>

          <span
            className="
              text-sm
              font-bold
            "
            style={{
              color:
                palette.warning,
            }}
          >
            {formatRupiah(remaining)}
          </span>

        </div>

      )}


      {/* =================================================
          DIVIDER
      ================================================= */}

      <div
        className="
          my-3
          border-t
          border-dashed
          border-[var(--border-soft)]
        "
      />


      {/* =================================================
          CHANGE
      ================================================= */}

      <div
        className="
          relative
          overflow-hidden
          rounded-2xl
          border
          p-3.5
        "
        style={{
          borderColor:
            `${palette.success}30`,
          background:
            `${palette.success}08`,
        }}
      >

        {/* Success glow */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            -right-6
            -top-8
            h-20
            w-20
            rounded-full
            opacity-20
            blur-xl
          "
          style={{
            background:
              palette.success,
          }}
        />

        <div
          className="
            relative
            flex
            items-center
            justify-between
          "
        >

          <div className="flex items-center gap-2.5">

            <div
              className="
                flex
                h-8
                w-8
                items-center
                justify-center
                rounded-xl
              "
              style={{
                background:
                  `${palette.success}15`,
                color:
                  palette.success,
              }}
            >
              <Banknote
                size={15}
                strokeWidth={2.2}
              />
            </div>

            <div>

              <p
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                "
                style={{
                  color:
                    palette.success,
                }}
              >
                Kembalian
              </p>

              <p
                className="
                  mt-0.5
                  text-[9px]
                  text-[var(--text-soft)]
                "
              >
                Jumlah yang harus dikembalikan
              </p>

            </div>

          </div>

          <span
            className="
              relative
              text-xl
              font-black
              tracking-tight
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

    </div>
  );
}

