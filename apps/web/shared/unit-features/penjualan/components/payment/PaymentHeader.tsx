"use client";

//====================================================================
// apps\web\shared\unit-features\penjualan\components\payment\PaymentHeader.tsx
//====================================================================

import {
  CreditCard,
  Sparkles,
} from "lucide-react";

import IconAction from "@/components/ui/buttons/IconAction";

import { useTheme } from "@/components/ui/theme";

import {
  formatRupiah,
} from "../../utils/currency";

/* =====================================================
   PROPS
===================================================== */

interface PaymentHeaderProps {
  total: number;

  onClose: () => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function PaymentHeader({
  total,
  onClose,
}: PaymentHeaderProps) {

  const {
    palette,
  } = useTheme();

  return (

    <div
      className="
        relative
        mb-6
        overflow-hidden
        rounded-[26px]
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        shadow-sm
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
          -right-16
          -top-20
          h-48
          w-48
          rounded-full
          opacity-20
          blur-3xl
        "
        style={{
          background:
            palette.primary,
        }}
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -bottom-24
          left-1/3
          h-40
          w-40
          rounded-full
          opacity-10
          blur-3xl
        "
        style={{
          background:
            palette.accent,
        }}
      />


      {/* =================================================
          TOP ACCENT
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          absolute
          left-8
          top-0
          h-0.5
          w-24
          rounded-full
          opacity-80
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              ${palette.primary},
              ${palette.accent},
              transparent
            )
          `,
        }}
      />


      {/* =================================================
          CONTENT
      ================================================= */}

      <div
        className="
          relative
          flex
          items-start
          justify-between
          gap-5
          p-5
          sm:p-6
        "
      >

        {/* =================================================
            PAYMENT INFO
        ================================================= */}

        <div className="min-w-0">

          {/* Label */}

          <div
            className="
              mb-2
              flex
              items-center
              gap-2
            "
          >

            <span
              className="
                flex
                h-7
                w-7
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
              <CreditCard size={14} />
            </span>

            <div
              className="
                flex
                items-center
                gap-1.5
              "
            >

              <span
                className="
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.16em]
                  text-[var(--text-soft)]
                "
              >
                Total Pembayaran
              </span>

              <Sparkles
                size={11}
                style={{
                  color:
                    palette.accent,
                }}
              />

            </div>

          </div>


          {/* Total */}

          <div
            className="
              bg-clip-text
              text-3xl
              font-black
              tracking-tight
              text-transparent
              sm:text-4xl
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
          </div>


          {/* Supporting text */}

          <p
            className="
              mt-1
              text-[10px]
              text-[var(--text-muted)]
            "
          >
            Nominal yang harus diselesaikan
          </p>

        </div>


        {/* =================================================
            CLOSE
        ================================================= */}

        <div
          className="
            shrink-0
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-1
            shadow-sm
            transition-all
            duration-300
            hover:border-[var(--primary)]
            hover:shadow-md
          "
        >

          <IconAction
            variant="close"
            onClick={onClose}
          />

        </div>

      </div>


      {/* =================================================
          BOTTOM STATUS
      ================================================= */}

      <div
        className="
          relative
          flex
          items-center
          gap-2
          border-t
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-5
          py-2.5
          sm:px-6
        "
      >

        <span
          className="
            h-1.5
            w-1.5
            rounded-full
            shadow-sm
          "
          style={{
            background:
              palette.success,
            boxShadow:
              `0 0 0 4px ${palette.success}12`,
          }}
        />

        <span
          className="
            text-[9px]
            font-semibold
            uppercase
            tracking-[0.14em]
            text-[var(--text-soft)]
          "
        >
          Menunggu pembayaran
        </span>

      </div>

    </div>

  );
}

