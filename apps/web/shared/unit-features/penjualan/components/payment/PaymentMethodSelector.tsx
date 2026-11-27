"use client";

//====================================================================
// apps\web\shared\unit-features\penjualan\components\payment\PaymentMethodSelector.tsx
//====================================================================

import {
  Check,
  CreditCard,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import QuickAction
  from "@/components/ui/buttons/QuickAction";

import {
  useTheme,
} from "@/components/ui/theme";

import type {
  PenjualanMode,
} from "../../pages/PenjualanPage";

import PaymentService, {
  CashAccountData,
  PosPaymentOption,
} from "../../services/payment.service";

/* =====================================================
   PROPS
===================================================== */

interface PaymentMethodSelectorProps {
  value:
    | PosPaymentOption
    | null;

  onChange: (
    method: PosPaymentOption,
  ) => void;

  mode:
    | PenjualanMode;

  entityId: string;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function PaymentMethodSelector({
  value,
  onChange,
  mode,
  entityId,
}: PaymentMethodSelectorProps) {

  const {
    palette,
  } = useTheme();

  const [
    accounts,
    setAccounts,
  ] = useState<CashAccountData[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  /* ===================================================
     LOAD PAYMENT METHODS
  =================================================== */

  useEffect(() => {

    let cancelled = false;

    async function loadAccounts() {

      try {

        setLoading(true);

        const result =
          await PaymentService.getCashAccounts(
            mode,
            entityId,
          );

        if (cancelled) {
          return;
        }

        setAccounts(result);

      } catch {

        if (!cancelled) {
          setAccounts([]);
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    }

    loadAccounts();

    return () => {
      cancelled = true;
    };

  }, [
    mode,
    entityId,
  ]);

  /* ===================================================
     MAP API TYPE → POS PAYMENT METHOD
  =================================================== */

  const posMethods =
    useMemo<PosPaymentOption[]>(() => {
      return PaymentService.buildPaymentOptions(
        accounts,
      );
    }, [
      accounts,
    ]);

  /* ===================================================
     RENDER
  =================================================== */

  return (

    <div className="space-y-5">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="flex items-start gap-3">

        <div
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--brand-primary-soft)]
            shadow-sm
          "
          style={{
            color:
              palette.primary,
          }}
        >

          <CreditCard
            size={18}
          />

        </div>

        <div>

          <div
            className="
              text-sm
              font-bold
              tracking-tight
              text-[var(--fg)]
            "
          >
            Pilih Metode Pembayaran
          </div>

          <div
            className="
              mt-1
              text-[11px]
              leading-4
              text-[var(--text-soft)]
            "
          >
            Pilih metode yang digunakan pelanggan.
          </div>

        </div>

      </div>

      {/* =================================================
          METHOD GRID
      ================================================= */}

      <div
        className="
          grid
          grid-cols-1
          gap-3
          sm:grid-cols-3
        "
      >

        {loading ? (

          <div
            className="
              col-span-full
              py-6
              text-center
              text-xs
              text-[var(--text-soft)]
            "
          >
            Memuat metode pembayaran...
          </div>

        ) : posMethods.length === 0 ? (

          <div
            className="
              col-span-full
              py-6
              text-center
              text-xs
              text-[var(--text-soft)]
            "
          >
            Belum ada metode pembayaran yang tersedia.
          </div>

        ) : (

          posMethods.map(
            (method) => {
              const active =
                value?.value === method.value;

              const Icon =
                method.icon;

              return (

                <div
                  key={method.value}
                  className="
                    relative
                    overflow-hidden
                    rounded-2xl
                  "
                >

                  {/* PREMIUM ACTIVE GLOW */}

                  <div
                    aria-hidden="true"
                    className={`
                      pointer-events-none
                      absolute
                      inset-0
                      rounded-2xl
                      transition-opacity
                      duration-300
                      ${
                        active
                          ? "opacity-100"
                          : "opacity-0"
                      }
                    `}
                    style={{
                      background: `
                        radial-gradient(
                          circle at 20% 20%,
                          ${palette.primary}20,
                          transparent 65%
                        )
                      `,
                    }}
                  />

                  {/* TOP ACCENT */}

                  <span
                    aria-hidden="true"
                    className={`
                      absolute
                      left-1/2
                      top-0
                      z-20
                      h-0.5
                      -translate-x-1/2
                      rounded-full
                      transition-all
                      duration-300
                      ${
                        active
                          ? "w-1/2 opacity-100"
                          : "w-0 opacity-0"
                      }
                    `}
                    style={{
                      background: `
                        linear-gradient(
                          90deg,
                          transparent,
                          ${palette.primary},
                          transparent
                        )
                      `,
                    }}
                  />

                  {/* PAYMENT METHOD */}

                  <QuickAction
                    label={
                      method.label
                    }
                    onClick={() =>
                      onChange(
                        method,
                      )
                    }
                    className={`
                      relative
                      z-10
                      min-h-[88px]
                      w-full
                      rounded-2xl
                      border
                      transition-all
                      duration-300

                      ${
                        active
                          ? `
                            !border-[var(--primary)]
                            !bg-[var(--brand-primary-soft)]
                            !text-[var(--primary)]
                            shadow-md
                          `
                          : `
                            !border-[var(--border-soft)]
                            !bg-[var(--card)]
                            !text-[var(--fg)]
                            hover:-translate-y-0.5
                            hover:!border-[var(--primary)]
                            hover:shadow-lg
                          `
                      }
                    `}
                  />

                  {/* DESCRIPTION */}

                  <div
                    className="
                      pointer-events-none
                      absolute
                      bottom-2.5
                      left-0
                      right-0
                      z-20
                      text-center
                    "
                  >

                    <span
                      className="
                        text-[9px]
                        font-medium
                        text-[var(--text-soft)]
                      "
                    >
                      {
                        method.description
                      }
                    </span>

                  </div>

                  {/* ACTIVE CHECK */}

                  <span
                    className={`
                      pointer-events-none
                      absolute
                      right-2.5
                      top-2.5
                      z-30
                      flex
                      h-5
                      w-5
                      items-center
                      justify-center
                      rounded-full
                      transition-all
                      duration-300
                      ${
                        active
                          ? "scale-100 opacity-100"
                          : "scale-75 opacity-0"
                      }
                    `}
                    style={{
                      background:
                        palette.primary,

                      color:
                        palette.primaryForeground,
                    }}
                  >

                    <Check
                      size={11}
                      strokeWidth={3}
                    />

                  </span>

                </div>

              );

            },
          )

        )}

      </div>

    </div>

  );

}