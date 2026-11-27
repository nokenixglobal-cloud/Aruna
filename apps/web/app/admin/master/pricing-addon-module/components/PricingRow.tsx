//======================================================
// apps/web/app/admin/master/pricing-addon-module/components/PricingRow.tsx
//======================================================

"use client";

import {
  Pencil,
  Trash2,
} from "lucide-react";

import clsx from "clsx";

import {
  getIcon,
} from "@/constants/icons";

import RowActionMenu
  from "@/components/ui/common/RowActionMenu";

import type {
  PricingAddonRowProps,
} from "../types/pricing-addon.types";


/* =====================================================
   UTIL
===================================================== */

function rupiah(
  value?: number,
) {

  if (
    value === undefined ||
    value === null
  ) {

    return "-";

  }


  return `Rp ${value.toLocaleString(
    "id-ID",
  )}`;

}


/* =====================================================
   COMPONENT
===================================================== */

export default function PricingRow({

  item,

  index,

  onEdit,

  onDelete,

}: PricingAddonRowProps) {

  const Icon =
    getIcon(
      item.menuIcon,
    );


  return (

    <div
      className={clsx(

        "border-b",

        "border-[var(--border-soft)]",

        "last:border-b-0",

        "px-5",

        "py-4",

        "transition-colors",

        "hover:bg-[var(--brand-primary-soft)]/30",

      )}
    >

      <div
        className="
          flex
          w-full
          items-center
          gap-5
        "
      >

        {/* ======================================
            NOMOR
        ====================================== */}

        <div
          className="
            w-7
            shrink-0
            text-right
            text-sm
            font-medium
            text-[var(--text-soft)]
          "
        >

          {index + 1}.

        </div>


        {/* ======================================
            ACTION
        ====================================== */}

        <div
          className="
            shrink-0
          "
        >

          <RowActionMenu
            actions={[

              {

                label:
                  "Edit",

                icon:
                  <Pencil
                    size={16}
                  />,

                onClick:
                  () =>
                    onEdit(
                      item,
                    ),

              },


              {

                label:
                  "Hapus",

                danger:
                  true,

                icon:
                  <Trash2
                    size={16}
                  />,

                onClick:
                  () =>
                    onDelete(
                      item,
                    ),

              },

            ]}
          />

        </div>


        {/* ======================================
            STATUS
        ====================================== */}

        <span
          className={clsx(

            "h-2.5",

            "w-2.5",

            "shrink-0",

            item.isActive

              ? "bg-emerald-500"

              : "bg-slate-300 dark:bg-slate-600",

            "rounded-full",

          )}
        />


        {/* ======================================
            ICON
        ====================================== */}

        <div
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-[var(--brand-primary-soft)]
          "
        >

          {Icon && (

            <Icon
              size={20}
              className="
                text-[var(--brand-primary)]
              "
            />

          )}

        </div>


        {/* ======================================
            ADD-ON MODULE
        ====================================== */}

        <div
          className="
            min-w-0
            flex-[1.5]
          "
        >

          <div
            className="
              truncate
              font-semibold
              text-[var(--fg)]
            "
          >

            {item.menuNama}

          </div>


          <div
            className="
              mt-1
              text-xs
              text-[var(--text-soft)]
            "
          >

            Key :

            {" "}

            <span
              className="
                font-medium
              "
            >
              {item.menuKey}
            </span>

          </div>

        </div>


        {/* ======================================
            KETERANGAN
        ====================================== */}

        <div
          className="
            min-w-0
            flex-[2]
          "
        >

          <div
            className="
              truncate
              text-sm
              text-[var(--text-soft)]
            "
          >

            {
              item.menuDescription ||
              "-"
            }

          </div>


          {item.menuRoute && (

            <div
              className="
                mt-1
                truncate
                text-[10px]
                text-[var(--text-muted)]
              "
            >

              {item.menuRoute}

            </div>

          )}

        </div>


        {/* ======================================
            HARGA TAHUNAN
        ====================================== */}

        <div
          className="
            w-44
            shrink-0
            text-right
          "
        >

          <div
            className="
              font-semibold
              text-slate-900
              dark:text-white
            "
          >

            {
              rupiah(
                item.hargaTahunan,
              )
            }

          </div>


          <div
            className="
              mt-1
              text-xs
              text-[var(--text-soft)]
            "
          >

            Harga Tahunan

          </div>

        </div>


        {/* ======================================
            HARGA BULANAN
        ====================================== */}

        <div
          className="
            w-44
            shrink-0
            text-right
          "
        >

          <div
            className="
              font-semibold
              text-emerald-600
            "
          >

            {
              rupiah(
                item.hargaBulanan,
              )
            }

          </div>


          <div
            className="
              mt-1
              text-xs
              text-[var(--text-soft)]
            "
          >

            Harga Bulanan

          </div>

        </div>

      </div>

    </div>

  );

}