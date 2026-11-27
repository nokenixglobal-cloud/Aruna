//======================================================
// apps/web/app/(auth)/setup-awal/(company)/step4-pricing/components/pricing-total.tsx
//======================================================

"use client";

import {
  CheckCircle2,
  CreditCard,
  Sparkles,
} from "lucide-react";

import type {
  BillingPeriod,
} from "../types/pricing.types";


/* =====================================================
   PROPS
===================================================== */

type PricingTotalProps = {
  billingPeriod: BillingPeriod;

  bidangSubtotal: number;

  addonSubtotal: number;
  companyTypeSubtotal?: number;
};


/* =====================================================
   HELPERS
===================================================== */

const rupiah = (
  value: number,
) =>
  `Rp ${Number(
    value || 0,
  ).toLocaleString(
    "id-ID",
  )}`;


/* =====================================================
   COMPONENT
===================================================== */

export default function PricingTotal({
  billingPeriod,
  bidangSubtotal,
  addonSubtotal,
  companyTypeSubtotal = 0,
}: PricingTotalProps) {

  const total =
    companyTypeSubtotal +
    bidangSubtotal +
    addonSubtotal;


  const periodLabel =
    billingPeriod === "yearly"
      ? "tahunan"
      : "bulanan";


  return (
    <section
      className="
        relative
        overflow-hidden
        rounded-[30px]
        border
        border-[var(--brand-primary)]
        bg-[var(--brand-primary-soft)]
        p-5
        sm:p-6
      "
    >

      {/* =================================================
          PREMIUM GLOW
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          -right-24
          -top-24
          h-64
          w-64
          rounded-full
          bg-[var(--brand-primary)]
          opacity-20
          blur-3xl
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          -bottom-28
          -left-20
          h-52
          w-52
          rounded-full
          bg-[var(--brand-primary)]
          opacity-10
          blur-3xl
        "
      />


      {/* =================================================
          CONTENT
      ================================================= */}

      <div
        className="
          relative
          space-y-5
        "
      >

        {/* =================================================
            SUMMARY HEADER
        ================================================= */}

        <div
          className="
            flex
            items-start
            justify-between
            gap-4
          "
        >

          <div
            className="
              flex
              min-w-0
              items-center
              gap-3
            "
          >

            <div
              className="
                flex
                h-11
                w-11
                shrink-0
                items-center
                justify-center
                rounded-2xl
                bg-[var(--brand-primary)]
                text-white
                shadow-lg
                shadow-[var(--brand-primary)]/20
              "
            >

              <CreditCard
                size={19}
              />

            </div>


            <div className="min-w-0">

              <p
                className="
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.16em]
                  text-[var(--text-soft)]
                "
              >
                Total Langganan
              </p>


              <p
                className="
                  mt-1
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Periode {periodLabel}
              </p>

            </div>

          </div>


          <div
            className="
              hidden
              items-center
              gap-1.5
              rounded-full
              bg-[var(--success)]/10
              px-3
              py-1.5
              text-[9px]
              font-bold
              text-[var(--success)]
              sm:flex
            "
          >

            <CheckCircle2
              size={11}
            />

            Transparan

          </div>

        </div>


        {/* =================================================
            PRICE BREAKDOWN
        ================================================= */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]/70
            p-4
            backdrop-blur-sm
          "
        >

          <div
            className="
              space-y-2.5
            "
          >

            {/* BIDANG */}

            <div
              className="
                flex
                items-center
                justify-between
                gap-4
                text-xs
              "
            >

              <span
                className="
                  text-[var(--text-soft)]
                "
              >
                Bidang usaha
              </span>


              <span
                className="
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {rupiah(
                  bidangSubtotal,
                )}
              </span>

            </div>


            {/* ADDON */}

            <div
              className="
                flex
                items-center
                justify-between
                gap-4
                text-xs
              "
            >

              <span
                className="
                  flex
                  items-center
                  gap-1.5
                  text-[var(--text-soft)]
                "
              >

                <Sparkles
                  size={11}
                  className="
                    text-[var(--brand-primary)]
                  "
                />

                Add-on module

              </span>


              <span
                className="
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {rupiah(
                  addonSubtotal,
                )}
              </span>

            </div>

          </div>


          {/* DIVIDER */}

          <div
            className="
              my-3
              border-t
              border-dashed
              border-[var(--border-soft)]
            "
          />


          {/* TOTAL */}

          <div
            className="
              flex
              items-end
              justify-between
              gap-4
            "
          >

            <div>

              <p
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.15em]
                  text-[var(--text-muted)]
                "
              >
                Total {periodLabel}
              </p>


              <p
                className="
                  mt-1
                  text-2xl
                  font-extrabold
                  tracking-tight
                  text-[var(--fg)]
                  sm:text-3xl
                "
              >
                {rupiah(
                  total,
                )}
              </p>

            </div>


            <span
              className="
                rounded-full
                bg-[var(--brand-primary)]/10
                px-2.5
                py-1
                text-[9px]
                font-bold
                text-[var(--brand-primary)]
              "
            >
              {billingPeriod ===
              "yearly"
                ? "YEARLY"
                : "MONTHLY"}
            </span>

          </div>

        </div>


      </div>

    </section>
  );
}
