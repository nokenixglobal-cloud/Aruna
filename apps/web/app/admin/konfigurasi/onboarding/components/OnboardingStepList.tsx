//======================================================
// apps\web\app\admin\konfigurasi\onboarding\components\OnboardingStepList.tsx
//======================================================

"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  ChevronDown,
  ChevronRight,
  Trash2,
} from "lucide-react";

import {
  getIcon,
} from "@/constants/icons";

import RowActionMenu from "@/components/ui/common/RowActionMenu";

import type {
  OnboardingStepListProps,
  OnboardingStep,
  MenuType,
} from "../types/onboarding.types";

interface MenuLevelGroup {
  parent: MenuType;
  steps: OnboardingStep[];
}

export default function OnboardingStepList({
  companyTypeKode,
  menus,
}: OnboardingStepListProps) {

  const [
    openLevel,
    setOpenLevel,
  ] = useState<
    Record<string, boolean>
  >({});

  /* =====================================================
     CONFIG
  ===================================================== */

  const config =
    menus.configs.find(
      (item) =>
        item.company_type_kode ===
        companyTypeKode,
    );


  /* =====================================================
     GROUP BY MENU LEVEL
     
     Semua child dikelompokkan berdasarkan
     parent/menu level masing-masing.
  ===================================================== */

  const groups =
    useMemo(
      (): MenuLevelGroup[] => {

        if (!config) {
          return [];
        }

        const map =
          new Map<
            string,
            MenuLevelGroup
          >();

        const sortedSteps =
          [...config.steps].sort(
            (a, b) =>
              (
                a.order_number ?? 0
              ) -
              (
                b.order_number ?? 0
              ),
          );

        sortedSteps.forEach(
          (step) => {

            const menu =
              step.menu ??
              menus.masterMenus.find(
                (item) =>
                  item.id ===
                  step.menu_id,
              );

            if (!menu) {
              return;
            }

            const parentId =
              menu.parent_id;

            /*
             * Hanya child menu yang mempunyai
             * parent yang ditampilkan di dalam
             * Menu Level.
             */

            if (!parentId) {
              return;
            }

            const parent =
              step.parent_menu ??
              menus.masterMenus.find(
                (item) =>
                  item.id ===
                  parentId,
              );

            if (!parent) {
              return;
            }

            const existing =
              map.get(
                parent.id,
              );

            if (existing) {

              existing.steps.push(
                step,
              );

            } else {

              map.set(
                parent.id,
                {
                  parent,
                  steps: [
                    step,
                  ],
                },
              );

            }

          },
        );

        /*
         * Urutkan Menu Level berdasarkan
         * order_number pada master menu.
         */

        return Array.from(
          map.values(),
        ).sort(
          (a, b) =>
            (
              a.parent.order_number ?? 0
            ) -
            (
              b.parent.order_number ?? 0
            ),
        );

      },
      [
        config,
        menus.masterMenus,
      ],
    );


  /* =====================================================
     EMPTY
  ===================================================== */

  if (!config || groups.length === 0) {

    return (
      <p className="py-3 text-sm text-[var(--text-soft)]">
        Belum ada langkah onboarding.
      </p>
    );

  }


  /* =====================================================
     TOGGLE MENU LEVEL
  ===================================================== */

  const toggleLevel =
    (
      parentId: string,
    ) => {

      setOpenLevel(
        (prev) => ({

          ...prev,

          [parentId]:
            !(
              prev[parentId] ??
              true
            ),

        }),
      );

    };


  /* =====================================================
     HAPUS MENU LEVEL
     
     Menghapus seluruh onboarding step
     yang berada di bawah Menu Level tersebut.
  ===================================================== */

  const handleRemoveLevel =
    async (
      steps: OnboardingStep[],
    ) => {

      if (
        steps.length === 0
      ) {
        return;
      }

      /*
       * Hapus setiap child step.
       *
       * removeStep() juga akan melakukan
       * reload data setelah proses delete.
       */

      for (
        const step
        of steps
      ) {

        await menus.removeStep(
          companyTypeKode,
          step.menu_id,
        );

      }

    };


  return (

    <div className="ml-2 divide-y divide-[var(--border-soft)] sm:ml-8">

      {groups.map(
        (
          group,
          levelIndex,
        ) => {

          const expanded =
            openLevel[
              group.parent.id
            ] ?? true;

          return (

            <div
              key={
                group.parent.id
              }
              className="min-w-0 py-2.5"
            >

              {/* =================================================
                  MENU LEVEL ROW
              ================================================= */}

              <div
                className="
                  flex
                  min-w-0
                  items-center
                  gap-2
                "
              >

                {/* =================================================
                    EXPAND / COLLAPSE
                ================================================= */}

                <button
                  type="button"
                  className="
                    flex
                    h-7
                    w-7
                    shrink-0
                    items-center
                    justify-center
                    rounded-md
                    text-[var(--text-soft)]
                    transition-colors
                    hover:bg-[var(--surface-soft)]
                    hover:text-[var(--primary)]
                  "
                  onClick={() =>
                    toggleLevel(
                      group.parent.id,
                    )
                  }
                  aria-expanded={expanded}
                  aria-label={
                    expanded
                      ? "Tutup menu level"
                      : "Buka menu level"
                  }
                >

                  {expanded ? (

                    <ChevronDown
                      size={18}
                    />

                  ) : (

                    <ChevronRight
                      size={18}
                    />

                  )}

                </button>


                {/* =================================================
                    ROW ACTION MENU LEVEL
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
                          "Hapus Menu Level",

                        icon: (
                          <Trash2
                            size={16}
                          />
                        ),

                        danger:
                          true,

                        onClick: () =>
                          void handleRemoveLevel(
                            group.steps,
                          ),
                      },

                    ]}
                  />

                </div>


                {/* =================================================
                    NO MENU LEVEL
                ================================================= */}

                <span
                  className="
                    w-7
                    shrink-0
                    text-center
                    text-xs
                    font-bold
                    text-[var(--text-muted)]
                  "
                >
                  {levelIndex + 1}
                </span>


                {/* =================================================
                    MENU LEVEL
                ================================================= */}

                <div
                  className="
                    min-w-0
                    flex-1
                    truncate
                    font-semibold
                    text-[var(--fg)]
                  "
                >

                  {
                    group.parent.label
                  }

                </div>


                {/* =================================================
                    CHILD COUNT
                ================================================= */}

                <div
                  className="
                    shrink-0
                    rounded-full
                    bg-[var(--surface-soft)]
                    px-3
                    py-1
                    text-xs
                    font-semibold
                    text-[var(--text-soft)]
                  "
                >

                  {
                    group.steps.length
                  }
                  {" "}
                  Child

                </div>

              </div>


              {/* =================================================
                  CHILD LIST
                  
                  Hanya ditampilkan ketika Menu Level
                  dalam keadaan terbuka.
              ================================================= */}

              {expanded && (

                <div
                  className="ml-6 mt-2 divide-y divide-[var(--border-soft)] border-t border-[var(--border-soft)] sm:ml-12"
                >

                  {group.steps.map(
                    (
                      step,
                      childIndex,
                    ) => {

                      const Icon =
                        getIcon(
                          step.menu?.icon,
                        );

                      return (

                        <div
                          key={
                            step.id
                          }
                          className="grid grid-cols-[1.25rem_1.75rem_minmax(0,1fr)] items-center gap-x-2 gap-y-1 py-2.5 sm:grid-cols-[1.5rem_1.75rem_minmax(0,1fr)_minmax(0,1.2fr)] sm:gap-x-3"
                        >

                          {/* =======================================
                              CHILD NUMBER
                          ======================================= */}

                          <span
                            className="
                              text-center
                              text-xs
                              font-bold
                              text-[var(--text-muted)]
                            "
                          >
                            {
                              childIndex + 1
                            }
                          </span>


                          {/* =======================================
                              ROW ACTION MENU CHILD
                          ======================================= */}

                          <div
                            className="
                              flex
                              shrink-0
                              justify-center
                            "
                          >

                            <RowActionMenu
                              actions={[

                                {
                                  label:
                                    "Hapus",

                                  icon: (
                                    <Trash2
                                      size={16}
                                    />
                                  ),

                                  danger:
                                    true,

                                  onClick: () =>
                                    void menus.removeStep(
                                      companyTypeKode,
                                      step.menu_id,
                                    ),
                                },

                              ]}
                            />

                          </div>


                          {/* =======================================
                              CHILD MENU
                          ======================================= */}

                          <div
                            className="
                              flex
                              min-w-0
                              items-center
                              gap-2
                            "
                          >

                            {Icon && (

                              <Icon
                                size={15}
                                className="
                                  shrink-0
                                  text-[var(--primary)]
                                "
                              />

                            )}

                            <div
                              className="
                                min-w-0
                              "
                            >

                              <p
                                className="
                                  truncate
                                  text-sm
                                  font-semibold
                                  text-[var(--fg)]
                                "
                              >
                                {
                                  step.menu?.label ??
                                  step.title
                                }
                              </p>

                              <p
                                className="
                                  truncate
                                  text-[10px]
                                  text-[var(--text-muted)]
                                "
                              >
                                {
                                  step.menu?.key
                                }
                              </p>

                            </div>

                          </div>


                          {/* =======================================
                              KETERANGAN
                          ======================================= */}

                          {step.description && (
                            <p className="col-start-3 row-start-2 min-w-0 break-words text-xs text-[var(--text-soft)] sm:col-start-4 sm:row-start-1">
                              {step.description}
                            </p>
                          )}

                        </div>

                      );

                    },
                  )}

                </div>

              )}

            </div>

          );

        },
      )}

    </div>

  );

}