//======================================================
// apps/web/app/(auth)/setup-awal/(company)/step4-pricing/components/addon-module-card.tsx
//======================================================

"use client";

import {
  Check,
  ChevronRight,
  Crown,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { getIcon } from "@/constants/icons";

import type {
  AddonModule,
} from "../types/addon-module.types";

import type {
  BillingPeriod,
} from "../types/pricing.types";


/* =====================================================
   PROPS
===================================================== */

type AddonModuleCardProps = {
  module:
    AddonModule;

  billingPeriod:
    BillingPeriod;

  selected:
    boolean;

  showBothPeriods?: boolean;

  onToggle:
    () => void;
};


/* =====================================================
   HELPERS
===================================================== */

function rupiah(
  value: number,
) {

  const amount =
    Number.isFinite(
      Number(value),
    )
      ? Number(value)
      : 0;


  return `Rp ${amount.toLocaleString(
    "id-ID",
  )}`;

}


/* =====================================================
   COMPONENT
===================================================== */

export default function AddonModuleCard({

  module,

  billingPeriod,

  showBothPeriods = false,

  selected,

  onToggle,

}: AddonModuleCardProps) {

  /* ===================================================
     PRICE
     
     Harga sudah berasal dari:
     
     master.pricing_addon_modules
     
     yang sebelumnya dipetakan oleh
     addon-module.service.ts.
  =================================================== */

  const price =
    billingPeriod ===
    "yearly"
      ? Number(
          module.yearly_price ??
          0,
        )
      : Number(
          module.monthly_price ??
          0,
        );
  const monthlyPrice = Number(module.monthly_price ?? 0);
  const yearlyPrice = Number(module.yearly_price ?? 0);


  /* ===================================================
     ICON
     
     Icon berasal dari:
       master.addon_modules.icon
  =================================================== */

  const ModuleIcon =
    getIcon(
      module.icon,
    );


  return (

    <button

      type="button"

      onClick={
        onToggle
      }

      aria-pressed={
        selected
      }

      className={`

        group

        relative

        w-full

        overflow-hidden

        rounded-3xl

        border

        p-5

        text-left

        transition-all

        duration-300

        focus:outline-none

        focus:ring-2

        focus:ring-[var(--brand-primary)]/20

        ${
          selected
            ? `

              border-[var(--brand-primary)]

              bg-[var(--brand-primary-soft)]

              shadow-lg

              shadow-[var(--brand-primary)]/10

            `
            : `

              border-[var(--border-soft)]

              bg-[var(--surface)]

              hover:border-[var(--brand-primary)]/40

              hover:shadow-md

            `
        }

      `}

    >

      {/* =================================================
          AMBIENT GLOW
      ================================================= */}

      <div

        className={`

          pointer-events-none

          absolute

          -right-16

          -top-16

          h-36

          w-36

          rounded-full

          bg-[var(--brand-primary)]

          blur-3xl

          transition-opacity

          duration-300

          ${
            selected
              ? "opacity-20"
              : "opacity-0 group-hover:opacity-10"
          }

        `}

      />


      {/* =================================================
          TOP
      ================================================= */}

      <div

        className="

          relative

          flex

          items-start

          justify-between

          gap-4

        "

      >

        {/* ICON */}

        <div

          className={`

            flex

            h-12

            w-12

            shrink-0

            items-center

            justify-center

            rounded-2xl

            transition-all

            duration-300

            ${
              selected
                ? `

                  bg-[var(--brand-primary)]

                  text-white

                  shadow-md

                  shadow-[var(--brand-primary)]/20

                `
                : `

                  bg-[var(--brand-primary-soft)]

                  text-[var(--brand-primary)]

                `
            }

          `}

        >

          {ModuleIcon ? (

            <ModuleIcon
              size={21}
            />

          ) : (

            <Sparkles
              size={21}
            />

          )}

        </div>


        {/* CHECK */}

        <div

          className={`

            flex

            h-7

            w-7

            shrink-0

            items-center

            justify-center

            rounded-full

            border

            transition-all

            duration-300

            ${
              selected
                ? `

                  border-[var(--brand-primary)]

                  bg-[var(--brand-primary)]

                  text-white

                `
                : `

                  border-[var(--border-soft)]

                  bg-[var(--surface-soft)]

                  text-transparent

                `
            }

          `}

        >

          <Check

            size={14}

            strokeWidth={3}

          />

        </div>

      </div>


      {/* =================================================
          BADGE
      ================================================= */}

      <div

        className="

          relative

          mt-4

          flex

          flex-wrap

          items-center

          gap-2

        "

      >

        <span

          className="

            inline-flex

            items-center

            gap-1.5

            rounded-full

            bg-[var(--brand-primary-soft)]

            px-2.5

            py-1

            text-[9px]

            font-bold

            uppercase

            tracking-[0.12em]

            text-[var(--brand-primary)]

          "

        >

          <Crown
            size={10}
          />

          Add-on Module

        </span>


        {module.badge && (

          <span

            className="

              rounded-full

              bg-[var(--success)]/10

              px-2.5

              py-1

              text-[9px]

              font-bold

              text-[var(--success)]

            "

          >

            {module.badge}

          </span>

        )}

      </div>


      {/* =================================================
          TITLE
      ================================================= */}

      <div

        className="

          relative

          mt-3

        "

      >

        <h3

          className="

            text-base

            font-bold

            tracking-tight

            text-[var(--fg)]

          "

        >

          {module.nama}

        </h3>


        <p

          className="

            mt-1

            font-mono

            text-[9px]

            font-medium

            uppercase

            tracking-wider

            text-[var(--text-muted)]

          "

        >

          {module.kode}

        </p>

      </div>


      {/* =================================================
          DESCRIPTION
      ================================================= */}

      {module.description && (

        <p

          className="

            relative

            mt-3

            line-clamp-3

            text-xs

            leading-5

            text-[var(--text-soft)]

          "

        >

          {module.description}

        </p>

      )}


      {/* =================================================
          PRICE
      ================================================= */}

      <div

        className="

          relative

          mt-5

          border-t

          border-[var(--border-soft)]

          pt-4

        "

      >

        <div

          className="

            flex

            items-end

            justify-between

            gap-3

          "

        >

          <div>

            <p

              className="

                text-[9px]

                font-semibold

                uppercase

                tracking-[0.14em]

                text-[var(--text-muted)]

              "

            >

              Biaya module

            </p>


            {showBothPeriods ? (
              <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="text-sm font-extrabold tracking-tight text-[var(--primary)]">
                  {monthlyPrice > 0 ? rupiah(monthlyPrice) : "Belum diatur"}
                  <span className="ml-1 text-[10px] font-medium text-[var(--text-soft)]">/ bulan</span>
                </span>
                <span className="text-sm font-extrabold tracking-tight text-[var(--primary)]">
                  {yearlyPrice > 0 ? rupiah(yearlyPrice) : "Belum diatur"}
                  <span className="ml-1 text-[10px] font-medium text-[var(--text-soft)]">/ tahun</span>
                </span>
              </div>
            ) : (
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-lg font-extrabold tracking-tight text-[var(--primary)]">
                  {rupiah(price)}
                </span>
                <span className="text-[10px] text-[var(--text-soft)]">
                  /{billingPeriod === "yearly" ? "tahun" : "bulan"}
                </span>
              </div>
            )}
          </div>


          {/* SELECT STATE */}

          <div

            className={`

              flex

              items-center

              gap-1

              text-[10px]

              font-bold

              transition-colors

              ${
                selected
                  ? "text-[var(--brand-primary)]"
                  : "text-[var(--text-muted)]"
              }

            `}

          >

            {selected
              ? "Dipilih"
              : "Pilih"}


            <ChevronRight

              size={13}

              className="

                transition-transform

                group-hover:translate-x-0.5

              "

            />

          </div>

        </div>

      </div>


      {/* =================================================
          SELECTED FOOTER
      ================================================= */}

      {selected && (

        <div

          className="

            relative

            mt-4

            flex

            items-center

            gap-2

            rounded-xl

            bg-[var(--success)]/10

            px-3

            py-2.5

            text-[10px]

            font-semibold

            text-[var(--success)]

          "

        >

          <ShieldCheck

            size={13}

            className="shrink-0"

          />

          Module akan ditambahkan
          ke langganan Anda.

        </div>

      )}

    </button>

  );

}
