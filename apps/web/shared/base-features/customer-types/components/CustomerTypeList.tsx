//================================================================
// apps\web\shared\base-features\customer-types\components\CustomerTypeList.tsx
//================================================================

"use client";

import { useState } from "react";

import {
  CalendarDays,
  CreditCard,
  Edit3,
  Plus,
  Percent,
  Trash2,
  Users,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import IconAction from "@/components/ui/buttons/IconAction";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import EmptyState from "@/components/ui/common/EmptyState";

import type {
  CustomerType,
  CustomerTypeMode,
} from "../types/customerType.types";


/* =====================================================
   TYPES
===================================================== */

type Unit = {
  id: string;

  nama_unit?: string | null;

  kode_unit?: string | null;
};


/* =====================================================
   PROPS
===================================================== */

interface CustomerTypeListProps {
  data: CustomerType[];
  units?: Unit[];
  mode?: CustomerTypeMode;
  tenantName?: string | null;
  /*
   * Read only digunakan ketika halaman
   * dibuka pada context UNIT.
   *
   * Unit hanya menggunakan Customer Type
   * milik Company.
   */
  readOnly?: boolean;

  /*
   * COMPANY:
   *   unitUuid berisi UUID unit ketika
   *   membuat Customer Type khusus unit.
   *
   *   null berarti Customer Type global.
   */
  onCreate?: (
    unitUuid: string | null,
  ) => void;

  onEdit?: (
    customerType: CustomerType,
  ) => void;

  onDelete?: (
    customerType: CustomerType,
  ) => void;
}


/* =====================================================
   HELPERS
===================================================== */

function formatCurrency(
  value?: number | null,
) {
  return Number(
    value ?? 0,
  ).toLocaleString(
    "id-ID",
  );
}


/* =====================================================
   CUSTOMER TYPE CARD
===================================================== */

interface CustomerTypeCardProps {
  customerType: CustomerType;

  index: number;

  readOnly: boolean;

  onEdit?: (
    customerType: CustomerType,
  ) => void;

  onDelete?: (
    customerType: CustomerType,
  ) => void;
}


function CustomerTypeCard({
  customerType,

  index,

  readOnly,

  onEdit,

  onDelete,
}: CustomerTypeCardProps) {
  const active =
    customerType.is_active !==
    false;


  const actions = [];


  if (
    !readOnly &&
    onEdit
  ) {
    actions.push({
      label:
        "Edit",

      icon: (
        <Edit3
          size={16}
        />
      ),

      onClick:
        () =>
          onEdit(
            customerType,
          ),
    });
  }


  if (
    !readOnly &&
    onDelete
  ) {
    actions.push({
      label:
        "Hapus",

      icon: (
        <Trash2
          size={16}
        />
      ),

      danger:
        true,

      onClick:
        () =>
          onDelete(
            customerType,
          ),
    });
  }


  return (
    <div
      className="
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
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
          items-start
          gap-2.5
        "
      >

        {/* =================================
            NUMBER
        ================================= */}

        <span
          className="
            hidden
            w-5
            shrink-0
            pt-1
            text-center
            font-mono
            text-xs
            font-semibold
            text-[var(--text-soft)]
            sm:block
          "
        >
          {String(
            index + 1,
          ).padStart(
            2,
            "0",
          )}
        </span>


        {/* =================================
            ACTION
        ================================= */}

        {!readOnly &&
          actions.length > 0 && (
            <div
              className="
                shrink-0
              "
            >
              <RowActionMenu
                actions={
                  actions
                }
              />
            </div>
          )}


        {/* =================================
            STATUS DOT
        ================================= */}

        <span
          className={`
            mt-2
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


        {/* =================================
            MAIN INFO
        ================================= */}

        <div
          className="
            min-w-0
            flex-1
          "
        >

          {/* NAME + CODE */}

          <div
            className="
              flex
              min-w-0
              flex-wrap
              items-center
              gap-x-3
              gap-y-1
            "
          >

            <span
              className="
                min-w-0
                max-w-[280px]
                truncate
                text-sm
                font-semibold
                text-[var(--fg)]
              "
              title={
                customerType.name
              }
            >
              {
                customerType.name
              }
            </span>


            {customerType.code && (
              <span
                className="
                  rounded-md
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-2
                  py-0.5
                  font-mono
                  text-[9px]
                  font-semibold
                  text-[var(--primary)]
                "
              >
                {
                  customerType.code
                }
              </span>
            )}

          </div>


          {/* DESCRIPTION */}

          <p
            className="
              mt-1
              line-clamp-2
              text-[10px]
              leading-5
              text-[var(--text-soft)]
            "
          >
            {
              customerType.description?.trim() ||
              "Customer standar / default"
            }
          </p>


          {/* =================================
              COMMERCIAL
          ================================= */}

          <div
            className="
              mt-2
              flex
              flex-wrap
              items-center
              gap-2
            "
          >

            {/* DISCOUNT */}

            <span
              className="
                inline-flex
                items-center
                gap-1.5
                rounded-lg
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-2
                py-1
                text-[9px]
                text-[var(--text-soft)]
              "
            >
              <Percent
                size={10}
                className="
                  text-[var(--primary)]
                "
              />

              Diskon{" "}

              <strong
                className="
                  text-[var(--fg)]
                "
              >
                {Number(
                  customerType.default_discount ??
                    0,
                ).toFixed(
                  2,
                )}
                %
              </strong>
            </span>


            {/* CREDIT */}

            <span
              className="
                inline-flex
                items-center
                gap-1.5
                rounded-lg
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-2
                py-1
                text-[9px]
                text-[var(--text-soft)]
              "
            >
              <CreditCard
                size={10}
                className="
                  text-[var(--primary)]
                "
              />

              Kredit{" "}

              <strong
                className="
                  text-[var(--fg)]
                "
              >
                Rp{" "}
                {formatCurrency(
                  customerType.credit_limit,
                )}
              </strong>
            </span>


            {/* PAYMENT TERM */}

            <span
              className="
                inline-flex
                items-center
                gap-1.5
                rounded-lg
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-2
                py-1
                text-[9px]
                text-[var(--text-soft)]
              "
            >
              <CalendarDays
                size={10}
                className="
                  text-[var(--primary)]
                "
              />

              Tempo{" "}

              <strong
                className="
                  text-[var(--fg)]
                "
              >
                {
                  customerType.payment_term ??
                  0
                }{" "}
                Hari
              </strong>
            </span>

          </div>

        </div>


        {/* =================================
            STATUS
        ================================= */}

        <div
          className="
            hidden
            shrink-0
            pt-1
            sm:block
          "
        >
          <StatusPill
            active={
              active
            }
          />
        </div>

      </div>

    </div>
  );
}


/* =====================================================
   COMPONENT
===================================================== */

export default function CustomerTypeList({
  data,
  units = [],
  mode = "COMPANY",
  tenantName = null,
  readOnly = false,
  onCreate,
  onEdit,
  onDelete,
}: CustomerTypeListProps) {

  const [selectedUnitUuid, setSelectedUnitUuid] =
    useState<string>(
      units[0]?.id ?? "",
    );  

  /* ===================================================
     LOCAL OPEN STATE
  =================================================== */

  const [openUnits, setOpenUnits] =
    useState<Record<string, boolean>>({});


  /* ===================================================
     TOGGLE UNIT
  =================================================== */

  const toggleUnit = (
    unitUuid: string,
  ) => {
    setOpenUnits(
      (current) => ({
        ...current,

        [unitUuid]:
          !current[unitUuid],
      }),
    );
  };


  /* ===================================================
     TENANT MODE
  =================================================== */

  if (
    mode === "TENANT"
  ) {

    /*
     * Empty tenant tetap menggunakan
     * EmptyState global.
     *
     * Tidak ada tombol di dalam empty state.
     * Tombol berada di Sticky Action Card.
     */

    if (
      data.length === 0
    ) {
      return (
        <div
          className="
            space-y-3
          "
        >
          <GlassCard
            className="
              overflow-hidden
            "
          >
            <EmptyState
              variant="compact"
              icon={
                <Users
                  size={22}
                />
              }
              title="Belum ada Customer Type"
              description="Belum ada Customer Type untuk tenant ini."
            />
          </GlassCard>
          {!readOnly && (
            <StickyActionCard
              icon={
                <Users
                  size={16}
                  strokeWidth={1.8}
                />
              }
              title="Kelola Customer Type Tenant"
              description="Tambahkan Customer Type untuk tenant."
              action={
                <ActionButton
                  icon={Plus}
                  onClick={() =>
                    onCreate?.(null)
                  }
                  size="sm"
                >
                  Tambah Customer Type
                </ActionButton>
              }
            />
          )}
        </div>
      );
    }


    return (
      <div
        className="
          space-y-3
        "
      >

        <GlassCard
          className="
            overflow-hidden
          "
        >

          {/* =============================================
              TENANT HEADER
          ============================================= */}

          <div
            className="
              flex
              items-center
              gap-3
              border-b
              border-[var(--border-soft)]
              px-3
              py-3
              sm:px-4
              sm:py-3.5
            "
          >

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


            <div
              className="
                min-w-0
                flex-1
              "
            >

              <h3
                className="
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                {tenantName ||
                  "Customer Type Tenant"}
              </h3>


              <p
                className="
                  mt-0.5
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                {data.length} customer type
                {data.length !== 1
                  ? "s"
                  : ""}
              </p>

            </div>

          </div>


          {/* =============================================
              TENANT CONTENT
          ============================================= */}

          <div
            className="
              space-y-2
              bg-[var(--surface-soft)]/30
              p-3
              sm:p-4
            "
          >

            {data.map(
              (
                customerType,
                index,
              ) => (
                <CustomerTypeCard
                  key={
                    customerType.id
                  }
                  customerType={
                    customerType
                  }
                  index={
                    index
                  }
                  readOnly={
                    readOnly
                  }
                  onEdit={
                    onEdit
                  }
                  onDelete={
                    onDelete
                  }
                />
              ),
            )}

          </div>

        </GlassCard>

        {!readOnly && (
          <StickyActionCard
            icon={
              <Users
                size={16}
                strokeWidth={1.8}
              />
            }
            title="Kelola Customer Type Tenant"
            description="Tambahkan Customer Type untuk tenant."
            action={
              <ActionButton
                icon={Plus}
                onClick={() =>
                  onCreate?.(null)
                }
                size="sm"
              >
                Tambah Customer Type
              </ActionButton>
            }
          />
        )}

      </div>
    );
  }


  /* ===================================================
     COMPANY MODE
  =================================================== */

  /*
   * Customer Type global:
   *
   *   unit_uuid = null
   *
   * Customer Type unit:
   *
   *   unit_uuid = UUID
   */

  const globalCustomerTypes =
    data.filter(
      (customerType) =>
        !(
          customerType.unit_uuid ??
          customerType.unit?.id
        ),
    );


  /* ===================================================
     GROUP CUSTOMER TYPE BY UNIT
  =================================================== */

  const customerTypesByUnit =
    new Map<
      string,
      CustomerType[]
    >();

  for (
    const unit of units
  ) {
    customerTypesByUnit.set(
      unit.id,
      [],
    );
  }


  for (
    const customerType of data
  ) {
    const unitUuid =
      customerType.unit_uuid ??
      customerType.unit?.id;

    if (!unitUuid) {
      continue;
    }

    const current =
      customerTypesByUnit.get(
        unitUuid,
      );

    if (current) {
      current.push(
        customerType,
      );
    }
  }


  /* ===================================================
     NO DATA / NO UNIT
  =================================================== */

  if (
    units.length === 0 &&
    globalCustomerTypes.length === 0
  ) {
    return (
      <div
        className="
          space-y-3
        "
      >
        <GlassCard
          className="
            overflow-hidden
          "
        >
          <EmptyState
            variant="compact"
            icon={
              <Users
                size={22}
              />
            }
            title="Belum ada Customer Type"
            description="Belum ada Customer Type untuk perusahaan ini."
          />
        </GlassCard>

        {!readOnly && (
          <StickyActionCard
            icon={
              <Users
                size={16}
                strokeWidth={1.8}
              />
            }
            title="Kelola Customer Type"
            description="Tambahkan Customer Type global atau khusus unit usaha."
            action={
              <div
                className="
                  flex
                  w-full
                  flex-col
                  gap-2
                  sm:w-auto
                  sm:flex-row
                  sm:items-center
                "
              >
                <ActionButton
                  variant="outline"
                  icon={Plus}
                  onClick={() =>
                    onCreate?.(null)
                  }
                  size="sm"
                >
                  Tambah Global
                </ActionButton>

                {units.length > 0 && (
                  <div
                    className="
                      flex
                      items-center
                      gap-2
                    "
                  >
                    <select
                      value={selectedUnitUuid}
                      onChange={(event) =>
                        setSelectedUnitUuid(
                          event.target.value,
                        )
                      }
                      className="
                        h-9
                        min-w-[160px]
                        rounded-xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--card)]
                        px-3
                        text-xs
                        text-[var(--fg)]
                        outline-none
                        transition-colors
                        focus:border-[var(--primary)]/50
                      "
                      aria-label="Pilih unit usaha"
                    >
                      {units.map(
                        (unit) => (
                          <option
                            key={unit.id}
                            value={unit.id}
                          >
                            {unit.nama_unit ||
                              "Unit Usaha"}
                            {unit.kode_unit
                              ? ` (${unit.kode_unit})`
                              : ""}
                          </option>
                        ),
                      )}
                    </select>

                    <ActionButton
                      icon={Plus}
                      onClick={() =>
                        onCreate?.(
                          selectedUnitUuid,
                        )
                      }
                      size="sm"
                    >
                      Tambah Unit
                    </ActionButton>
                  </div>
                )}
              </div>
            }
          />
        )}
      </div>
    );
  }


  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className="
        space-y-3
      "
    >

      {/* =================================================
          GLOBAL CUSTOMER TYPES
      ================================================= */}

      {globalCustomerTypes.length > 0 && (
        <GlassCard
          className="
            overflow-hidden
            transition-all
            duration-200
          "
        >

          <div
            className="
              flex
              items-center
              gap-3
              border-b
              border-[var(--border-soft)]
              px-3
              py-3
              sm:px-4
              sm:py-3.5
            "
          >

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


            <div
              className="
                min-w-0
                flex-1
              "
            >

              <h3
                className="
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                Global Perusahaan
              </h3>


              <p
                className="
                  mt-0.5
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Customer Type yang dapat
                digunakan oleh seluruh unit.
              </p>

            </div>


            <div
              className="
                hidden
                shrink-0
                items-center
                gap-1.5
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-2.5
                py-1
                sm:flex
              "
            >

              <span
                className="
                  h-1.5
                  w-1.5
                  rounded-full
                  bg-[var(--success)]
                "
              />

              <span
                className="
                  text-[10px]
                  font-semibold
                  text-[var(--text-soft)]
                "
              >
                {
                  globalCustomerTypes.length
                }{" "}
                customer type
              </span>

            </div>

          </div>


          <div
            className="
              space-y-2
              bg-[var(--surface-soft)]/30
              p-3
              sm:p-4
            "
          >

            {globalCustomerTypes.map(
              (
                customerType,
                index,
              ) => (
                <CustomerTypeCard
                  key={
                    customerType.id
                  }
                  customerType={
                    customerType
                  }
                  index={
                    index
                  }
                  readOnly={
                    readOnly
                  }
                  onEdit={
                    onEdit
                  }
                  onDelete={
                    onDelete
                  }
                />
              ),
            )}

          </div>

        </GlassCard>
      )}


      {/* =================================================
          UNIT GROUPS
      ================================================= */}

      {units.map(
        (unit) => {
          const customerTypes =
            customerTypesByUnit.get(
              unit.id,
            ) ?? [];


          const activeCount =
            customerTypes.filter(
              (item) =>
                item.is_active !==
                false,
            ).length;


          const isOpen =
            openUnits[unit.id] ===
            true;


          return (
            <GlassCard
              key={
                unit.id
              }
              className="
                overflow-hidden
                transition-all
                duration-200
              "
            >

              {/* =================================================
                  UNIT HEADER
              ================================================= */}

              <button
                type="button"
                onClick={() =>
                  toggleUnit(
                    unit.id,
                  )
                }
                className="
                  flex
                  w-full
                  items-center
                  gap-3
                  px-3
                  py-3
                  text-left
                  transition-colors
                  hover:bg-[var(--surface-soft)]
                  focus:outline-none
                  sm:px-4
                  sm:py-3.5
                "
                aria-expanded={
                  isOpen
                }
              >

                {/* CHEVRON */}

                <div
                  className="
                    shrink-0
                  "
                >
                  <IconAction
                    variant={
                      isOpen
                        ? "chevron-down"
                        : "chevron-right"
                    }
                    style="ghost"
                    size="sm"
                    interactive={false}
                  />
                </div>


                {/* UNIT ICON */}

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


                {/* UNIT INFO */}

                <div
                  className="
                    min-w-0
                    flex-1
                  "
                >

                  <div
                    className="
                      flex
                      min-w-0
                      flex-wrap
                      items-center
                      gap-x-2
                      gap-y-1
                    "
                  >

                    <h3
                      className="
                        min-w-0
                        truncate
                        text-sm
                        font-bold
                        text-[var(--fg)]
                      "
                    >
                      {unit.nama_unit ||
                        "Unit Usaha"}
                    </h3>


                    {unit.kode_unit && (
                      <>
                        <span
                          className="
                            hidden
                            text-[var(--border)]
                            sm:inline
                          "
                        >
                          |
                        </span>

                        <span
                          className="
                            rounded-md
                            border
                            border-[var(--border-soft)]
                            bg-[var(--surface-soft)]
                            px-2
                            py-0.5
                            font-mono
                            text-[9px]
                            font-semibold
                            text-[var(--primary)]
                          "
                        >
                          {
                            unit.kode_unit
                          }
                        </span>
                      </>
                    )}

                  </div>


                  <p
                    className="
                      mt-0.5
                      text-[10px]
                      text-[var(--text-soft)]
                      sm:hidden
                    "
                  >
                    {activeCount} customer
                    type aktif
                  </p>

                </div>


                {/* ACTIVE SUMMARY */}

                <div
                  className="
                    hidden
                    shrink-0
                    items-center
                    gap-1.5
                    rounded-full
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    px-2.5
                    py-1
                    sm:flex
                  "
                >

                  <span
                    className="
                      h-1.5
                      w-1.5
                      rounded-full
                      bg-[var(--success)]
                    "
                  />

                  <span
                    className="
                      text-[10px]
                      font-semibold
                      text-[var(--text-soft)]
                    "
                  >
                    {activeCount} customer
                    type aktif
                  </span>

                </div>

              </button>


              {/* =================================================
                  UNIT CONTENT
              ================================================= */}

              {isOpen && (
                <div
                  className="
                    border-t
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]/30
                    p-3
                    sm:p-4
                  "
                >

                  <div
                    className="
                      space-y-2
                    "
                  >

                    {/* =========================================
                        EMPTY STATE
                    ========================================= */}

                    {customerTypes.length ===
                    0 ? (

                      <EmptyState
                        variant="compact"
                        icon={
                          <Users
                            size={20}
                          />
                        }
                        title="Belum ada Customer Type"
                        description={
                          readOnly
                            ? "Belum ada Customer Type khusus untuk unit ini."
                            : "Belum ada Customer Type khusus untuk unit ini."
                        }
                      />

                    ) : (

                      customerTypes.map(
                        (
                          customerType,
                          index,
                        ) => (
                          <CustomerTypeCard
                            key={
                              customerType.id
                            }
                            customerType={
                              customerType
                            }
                            index={
                              index
                            }
                            readOnly={
                              readOnly
                            }
                            onEdit={
                              onEdit
                            }
                            onDelete={
                              onDelete
                            }
                          />
                        ),
                      )
                    )}

                  </div>

                </div>
              )}

            </GlassCard>
          );
        },
      )}

      {/* =================================================
          STICKY ACTION CARD
      ===================================================== */}

      {!readOnly && (
        <StickyActionCard
          icon={
            <Users
              size={16}
              strokeWidth={1.8}
            />
          }
          title="Kelola Customer Type"
          description="Tambahkan Customer Type global atau khusus unit usaha."
          actions={
            <>
              <ActionButton
                variant="outline"
                icon={Plus}
                onClick={() =>
                  onCreate?.(null)
                }
                size="sm"
              >
                Tambah Global
              </ActionButton>

              {units.length > 0 && (
                <div
                  className="
                    flex
                    items-center
                    gap-2
                  "
                >
                  <select
                    value={selectedUnitUuid}
                    onChange={(event) =>
                      setSelectedUnitUuid(
                        event.target.value,
                      )
                    }
                    className="
                      h-9
                      min-w-[160px]
                      rounded-xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--card)]
                      px-3
                      text-xs
                      text-[var(--fg)]
                      outline-none
                      transition-colors
                      focus:border-[var(--primary)]/50
                    "
                    aria-label="Pilih unit usaha"
                  >
                    {units.map(
                      (unit) => (
                        <option
                          key={unit.id}
                          value={unit.id}
                        >
                          {unit.nama_unit ||
                            "Unit Usaha"}
                          {unit.kode_unit
                            ? ` (${unit.kode_unit})`
                            : ""}
                        </option>
                      ),
                    )}
                  </select>

                  <ActionButton
                    icon={Plus}
                    onClick={() =>
                      onCreate?.(
                        selectedUnitUuid,
                      )
                    }
                    size="sm"
                  >
                    Tambah Unit
                  </ActionButton>
                </div>
              )}
            </>
          }
        />
      )}

    </div>
  );
}
