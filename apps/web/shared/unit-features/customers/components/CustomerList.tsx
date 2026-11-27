//========================================================
// apps\web\shared\unit-features\customers\components\CustomerList.tsx
//========================================================

"use client";

import {
  Eye,
  Pencil,
  Phone,
  Plus,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";
import EmptyState from "@/components/ui/common/EmptyState";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import type {
  Customer,
  CustomerMode,
} from "../types/customer.types";


/* =====================================================
   PROPS
===================================================== */

interface Props {
  mode: CustomerMode;

  data: Customer[];

  open: boolean;

  unitName?: string | null;
  tenantName?: string | null;
  onCreate: () => void;

  onToggle: () => void;

  onEdit: (
    customer: Customer,
  ) => void;

  onDelete: (
    customer: Customer,
  ) => void;

  onDetail: (
    customer: Customer,
  ) => void;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function CustomerList({
  mode,
  data,
  open,
  unitName,
  tenantName,
  onCreate,
  onToggle,
  onEdit,
  onDelete,
  onDetail,
}: Props) {

  /* ===================================================
     CONTEXT
  =================================================== */

  const isTenant =
    mode === "TENANT";

  const isCompany =
    mode === "COMPANY";

  const title =
    isTenant
      ? tenantName || "Customer Tenant"
      : unitName || "Unit Usaha";

  const subtitle =
    isTenant
      ? "Daftar customer tenant"
      : "Daftar customer unit usaha";

  const emptyTitle =
    isTenant
      ? "Belum ada customer tenant"
      : "Belum ada customer pada unit ini";

  const emptyDescription =
    isTenant
      ? "Belum ada data customer tenant yang terdaftar."
      : "Belum ada data customer yang terdaftar.";


  /* ===================================================
     STATISTICS
  =================================================== */

  const total =
    data.length;

  const active =
    data.filter(
      (customer) =>
        customer.is_active !== false,
    ).length;


  return (
    <div className="space-y-3">

      {/* =================================================
          LIST CARD
      ================================================= */}

      <GlassCard
        className="
          overflow-hidden
          border-[var(--border-soft)]
          bg-[var(--card)]
          shadow-[0_10px_35px_rgba(0,0,0,0.04)]
        "
      >

        {/* =================================================
            HEADER
        ================================================= */}

        <button
          type="button"
          onClick={onToggle}
          className="
            flex
            w-full
            items-center
            gap-3
            border-b
            border-[var(--border-soft)]
            px-5
            py-4
            text-left
            transition-colors
            hover:bg-[var(--surface-soft)]
            focus:outline-none
          "
          aria-expanded={open}
        >

          {/* CHEVRON */}

          <IconAction
            variant={
              open
                ? "chevron-down"
                : "chevron-right"
            }
            style="ghost"
            size="sm"
            interactive={false}
          />


          {/* ICON */}

          <div
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <Users
              size={16}
            />
          </div>


          {/* TITLE */}

          <div
            className="
              min-w-0
              flex-1
            "
          >
            <span
              className="
                block
                truncate
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              {title}
            </span>

            <span
              className="
                mt-0.5
                block
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              {subtitle}
            </span>
          </div>


          {/* STATISTICS */}

          <div
            className="
              ml-auto
              flex
              shrink-0
              items-center
              gap-4
            "
          >

            {/* TOTAL */}

            <div
              className="
                flex
                items-center
                gap-1.5
                whitespace-nowrap
              "
            >
              <span
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {total}
              </span>

              <span
                className="
                  hidden
                  text-xs
                  text-[var(--text-soft)]
                  sm:inline
                "
              >
                Customer
              </span>
            </div>


            {/* ACTIVE */}

            <div
              className="
                hidden
                items-center
                gap-1.5
                whitespace-nowrap
                sm:flex
              "
            >
              <span
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {active}
              </span>

              <span
                className="
                  h-2
                  w-2
                  rounded-full
                  bg-[var(--success)]
                "
                title="Customer aktif"
              />
            </div>

          </div>

        </button>


        {/* =================================================
            CONTENT
        ================================================= */}

        {open && (
          <div
            className="
              bg-[var(--surface-soft)]/40
              p-3
              sm:p-4
            "
          >

            {data.length === 0 ? (

              /* =================================================
                 EMPTY STATE
              ================================================= */

              <GlassCard
                className="
                  overflow-hidden
                  border-[var(--border-soft)]
                  bg-[var(--card)]
                "
              >
                <EmptyState
                  variant="compact"
                  className="py-4"
                  icon={
                    <div
                      className="
                        relative
                        flex
                        h-12
                        w-12
                        items-center
                        justify-center
                        rounded-2xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--surface-soft)]
                        shadow-sm
                      "
                    >
                      <span
                        className="
                          pointer-events-none
                          absolute
                          inset-0
                          rounded-2xl
                          bg-[var(--brand-primary-soft)]
                          opacity-30
                          blur-xl
                        "
                      />

                      <Users
                        size={23}
                        strokeWidth={1.5}
                        className="
                          relative
                          z-10
                          text-[var(--primary)]
                        "
                      />
                    </div>
                  }
                  title={
                    emptyTitle
                  }
                  description={
                    emptyDescription
                  }
                />
              </GlassCard>

            ) : (

              /* =================================================
                 CUSTOMER DATA
              ================================================= */

              <div
                className="
                  space-y-2
                "
              >

                {data.map(
                  (
                    customer,
                    index,
                  ) => {

                    const active =
                      customer.is_active !==
                      false;


                    return (
                      <GlassCard
                        key={
                          customer.id
                        }
                        className="
                          overflow-hidden
                          px-3
                          py-3
                          transition-all
                          duration-200
                          hover:border-[var(--primary)]/30
                        "
                      >

                        <div
                          className="
                            flex
                            min-w-0
                            items-center
                            gap-2.5
                          "
                        >

                          {/* NUMBER */}

                          <span
                            className="
                              w-5
                              shrink-0
                              text-center
                              font-mono
                              text-xs
                              font-semibold
                              text-[var(--text-soft)]
                            "
                          >
                            {index + 1}
                          </span>


                          {/* ACTION MENU */}

                          <RowActionMenu
                            actions={[
                              {
                                label:
                                  "Detail",

                                icon: (
                                  <Eye
                                    size={
                                      16
                                    }
                                  />
                                ),

                                onClick:
                                  () =>
                                    onDetail(
                                      customer,
                                    ),
                              },

                              {
                                label:
                                  "Edit",

                                icon: (
                                  <Pencil
                                    size={
                                      16
                                    }
                                  />
                                ),

                                onClick:
                                  () =>
                                    onEdit(
                                      customer,
                                    ),
                              },

                              {
                                label:
                                  "Hapus",

                                icon: (
                                  <Trash2
                                    size={
                                      16
                                    }
                                  />
                                ),

                                danger:
                                  true,

                                onClick:
                                  () =>
                                    onDelete(
                                      customer,
                                    ),
                              },
                            ]}
                          />


                          {/* STATUS DOT */}

                          <span
                            className={`
                              h-2
                              w-2
                              shrink-0
                              rounded-full
                              ${
                                active
                                  ? "bg-[var(--success)]"
                                  : "bg-[var(--text-soft)]"
                              }
                            `}
                            title={
                              active
                                ? "Aktif"
                                : "Tidak aktif"
                            }
                          />


                          {/* CUSTOMER INFO */}

                          <div
                            className="
                              flex
                              min-w-0
                              flex-1
                              items-center
                              gap-x-3
                              gap-y-1
                              overflow-hidden
                            "
                          >

                            {/* NAMA */}

                            <button
                              type="button"
                              onClick={() =>
                                onDetail(
                                  customer,
                                )
                              }
                              className="
                                min-w-0
                                max-w-[220px]
                                shrink-0
                                truncate
                                text-left
                                text-sm
                                font-semibold
                                text-[var(--fg)]
                                transition-colors
                                hover:text-[var(--primary)]
                              "
                              title={
                                customer.name
                              }
                            >
                              {
                                customer.name
                              }
                            </button>


                            {/* PEMISAH */}

                            <span
                              className="
                                shrink-0
                                text-xs
                                text-[var(--border)]
                              "
                            >
                              |
                            </span>


                            {/* LEGAL NAME */}

                            <span
                              className="
                                min-w-0
                                max-w-[220px]
                                shrink-0
                                truncate
                                text-xs
                                text-[var(--text-soft)]
                              "
                              title={
                                customer.legal_name ||
                                ""
                              }
                            >
                              {
                                customer.legal_name ||
                                "-"
                              }
                            </span>


                            {/* PEMISAH */}

                            <span
                              className="
                                shrink-0
                                text-xs
                                text-[var(--border)]
                              "
                            >
                              |
                            </span>


                            {/* ADDRESS */}

                            <span
                              className="
                                min-w-0
                                flex-1
                                truncate
                                text-xs
                                text-[var(--text-soft)]
                              "
                              title={
                                customer.address ||
                                ""
                              }
                            >
                              {
                                customer.address ||
                                "-"
                              }
                            </span>


                            {/* PEMISAH */}

                            <span
                              className="
                                shrink-0
                                text-xs
                                text-[var(--border)]
                              "
                            >
                              |
                            </span>


                            {/* PHONE */}

                            <span
                              className="
                                flex
                                shrink-0
                                items-center
                                gap-1.5
                                whitespace-nowrap
                                text-xs
                                text-[var(--text-soft)]
                              "
                            >
                              <Phone
                                size={12}
                              />

                              {
                                customer.phone ||
                                "-"
                              }
                            </span>

                          </div>


                          {/* STATUS INDICATOR */}

                          <span
                            className={`
                              hidden
                              h-7
                              w-7
                              shrink-0
                              items-center
                              justify-center
                              rounded-full
                              text-[10px]
                              font-bold
                              sm:inline-flex
                              ${
                                active
                                  ? `
                                    bg-[var(--success)]/10
                                    text-[var(--success)]
                                  `
                                  : `
                                    bg-[var(--surface-soft)]
                                    text-[var(--text-soft)]
                                  `
                              }
                            `}
                            title={
                              active
                                ? "Aktif"
                                : "Tidak aktif"
                            }
                          >
                            o
                          </span>

                        </div>
                      </GlassCard>
                    );
                  },
                )}

              </div>
            )}

            {/* =================================================
                COMPANY ACTION

                COMPANY:
                Tombol berada di dalam card,
                bagian bawah kanan.

                UNIT / TENANT:
                Tidak tampil di sini karena
                menggunakan sticky action.
            ================================================= */}

            {isCompany && (
              <div
                className="
                  mt-3
                  flex
                  justify-end
                  border-t
                  border-[var(--border-soft)]
                  pt-3
                "
              >
                <ActionButton
                  icon={Plus}
                  onClick={
                    onCreate
                  }
                  size="sm"
                >
                  Tambah Customer
                </ActionButton>
              </div>
            )}

          </div>
        )}
      </GlassCard>
        {!isCompany && (
          <StickyActionCard
            icon={
              <Users
                size={16}
                strokeWidth={1.8}
              />
            }
            title="Kelola customer"
            description="Tambahkan dan kelola data customer."
            action={
              <ActionButton
                icon={Plus}
                onClick={onCreate}
                size="sm"
              >
                Tambah Customer
              </ActionButton>
            }
          />
        )}
    </div>
  );
}

