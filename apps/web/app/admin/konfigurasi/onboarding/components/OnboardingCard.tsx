//======================================================
// apps\web\app\admin\konfigurasi\onboarding\components\OnboardingCard.tsx
//======================================================

"use client";

import {
  useState,
} from "react";

import {
  Building2,
  ChevronDown,
  ChevronRight,
  Plus,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

import OnboardingStepList from "./OnboardingStepList";
import OnboardingForm from "./OnboardingForm";

import type {
  OnboardingCardProps,
} from "../types/onboarding.types";

export default function OnboardingCard({
  config,
  menus,
}: OnboardingCardProps) {

  const [
    adding,
    setAdding,
  ] = useState(false);

  const isOpen =
    Boolean(
      menus.openCard[
        config.company_type_kode
      ],
    );

  return (

    <GlassCard
      className="
        overflow-hidden
      "
    >

      {/* =================================================
          COMPANY TYPE HEADER
      ================================================= */}

      <div
        className="
          flex
          min-w-0
          items-center
          gap-2
          border-b
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-4
          py-3
        "
      >

        {/* =================================================
            EXPAND / COLLAPSE
        ================================================= */}

        <button
          type="button"
          className="
            flex
            h-8
            w-8
            shrink-0
            items-center
            justify-center
            rounded-lg
            text-[var(--text-soft)]
            transition-colors
            hover:bg-[var(--surface-soft)]
            hover:text-[var(--fg)]
          "
          onClick={() =>
            menus.setOpenCard(
              (prev) => ({

                ...prev,

                [config.company_type_kode]:
                  !prev[
                    config.company_type_kode
                  ],

              }),
            )
          }
          aria-label={
            isOpen
              ? "Tutup Company Type"
              : "Buka Company Type"
          }
        >

          {isOpen ? (

            <ChevronDown
              size={20}
            />

          ) : (

            <ChevronRight
              size={20}
            />

          )}

        </button>


        {/* =================================================
            ROW ACTION
        ================================================= */}

        <div
          className="
            shrink-0
          "
        >

          <RowActionMenu
            actions={[

              {
                label:
                  "Hapus Konfigurasi",

                danger:
                  true,

                onClick: () =>
                  void menus.removeCompanyType(
                    config.company_type_kode,
                  ),

              },

            ]}
          />

        </div>


        {/* =================================================
            COMPANY TYPE NAME
        ================================================= */}

        <button
          type="button"
          className="
            min-w-0
            flex-1
            truncate
            text-left
          "
          onClick={() =>
            menus.setOpenCard(
              (prev) => ({

                ...prev,

                [config.company_type_kode]:
                  !prev[
                    config.company_type_kode
                  ],

              }),
            )
          }
        >

          <div
            className="
              flex
              min-w-0
              items-center
              gap-2
            "
          >

            <Building2
              size={17}
              className="
                shrink-0
                text-[var(--primary)]
              "
            />

            <span
              className="
                truncate
                font-semibold
                text-[var(--fg)]
              "
            >
              {
                config.company_type_nama
              }
            </span>

            <span
              className="
                shrink-0
                rounded-md
                bg-[var(--brand-primary-soft)]
                px-2
                py-1
                text-[11px]
                font-semibold
                text-[var(--primary)]
              "
            >
              {
                config.company_type_kode
              }
            </span>

          </div>

        </button>


        {/* =================================================
            TOTAL STEP
        ================================================= */}

        <div
          className="
            hidden
            shrink-0
            rounded-full
            bg-[var(--surface-soft)]
            px-3
            py-1
            text-xs
            font-semibold
            text-[var(--text-soft)]
            sm:block
          "
        >

          {
            config.steps.length
          }
          {" "}
          Step

        </div>


      </div>


      {/* =================================================
          COMPANY TYPE CONTENT
      ================================================= */}

      {isOpen && (

        <div
          className="
            space-y-4
            px-4
            py-4
          "
        >

          {/* =================================================
              MENU LEVEL → CHILD TREE
          ================================================= */}

          <OnboardingStepList

            companyTypeKode={
              config.company_type_kode
            }

            menus={
              menus
            }

          />

        </div>

      )}

      {isOpen && (
        <div className="flex justify-end border-t border-[var(--border-soft)] px-4 py-3">
          <ActionButton
            size="sm"
            variant="outline"
            icon={Plus}
            disabled={menus.loading || menus.saving}
            onClick={() => setAdding(true)}
          >
            Tambah Step
          </ActionButton>
        </div>
      )}

      {adding && (
        <OnboardingForm
          companyTypeKode={config.company_type_kode}
          menus={menus}
          onClose={() => setAdding(false)}
        />
      )}

    </GlassCard>

  );
}