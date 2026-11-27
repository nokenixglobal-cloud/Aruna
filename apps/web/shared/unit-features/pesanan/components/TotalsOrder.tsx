//=========================================================
// apps\web\shared\unit-features\pesanan\components\TotalsOrder.tsx
//=========================================================

"use client";

import React from "react";

import {
  Banknote,
  WalletCards,
} from "lucide-react";

import { cn } from "@/lib/utils";

import KeyValueRow from "@/components/ui/common/KeyValueRow";
import TextInput from "@/components/ui/forms/TextInput";

// =====================================================
// MODE
// =====================================================

export type TotalsOrderMode =
  | "TENANT"
  | "UNIT";

// =====================================================
// PROPS
// =====================================================

export type TotalsOrderProps = {
  /**
   * Scope order.
   *
   * TENANT:
   *   tenant_id = entityId
   *   unit_uuid = null
   *
   * UNIT:
   *   tenant_id = null
   *   unit_uuid = entityId
   */
  mode: TotalsOrderMode;

  /**
   * ID context:
   * - TENANT -> tenant ID
   * - UNIT   -> unit UUID
   */
  entityId: string;

  /**
   * Explicit ownership context.
   *
   * Nilai final tetap ditentukan oleh mode.
   */
  tenantId?: string | null;

  unitUuid?: string | null;

  subtotal?: number;

  discount?: number;

  tax?: number;

  serviceFee?: number;

  total?: number;

  items?: {
    label: string;
    value: string;
  }[];

  taxRate?: number;

  serviceRate?: number;

  dp?: number;

  onDpChange?: (
    val: number,
  ) => void;

  className?: string;
};

// =====================================================
// FORMAT RUPIAH
// =====================================================

const rp = (
  value?: number,
) =>
  `Rp ${Number(
    value || 0,
  ).toLocaleString(
    "id-ID",
    {
      maximumFractionDigits: 0,
    },
  )}`;

// =====================================================
// PARSE NUMBER
// =====================================================

const parseMoney = (
  value: string,
) => {
  const raw = String(
    value || "",
  ).replace(
    /[^\d]/g,
    "",
  );

  return Number(
    raw || 0,
  );
};

// =====================================================
// FORMAT MONEY INPUT
// =====================================================

const formatMoneyInput = (
  value: number,
) => {
  if (!value) {
    return "";
  }

  return value.toLocaleString(
    "id-ID",
    {
      maximumFractionDigits: 0,
    },
  );
};

// =====================================================
// COMPONENT
// =====================================================

export default function TotalsOrder({
  mode,
  entityId,
  tenantId = null,
  unitUuid = null,

  subtotal = 0,
  discount = 0,
  tax = 0,
  serviceFee = 0,
  items,
  total = 0,

  taxRate,
  serviceRate,

  dp = 0,
  onDpChange,

  className,
}: TotalsOrderProps) {
  // ===================================================
  // OWNERSHIP
  // ===================================================

  /**
   * Ownership hanya untuk menjaga context konsisten
   * dengan order builder.
   *
   * Komponen ini tidak melakukan POST/PATCH.
   *
   * TENANT:
   * tenant_id aktif
   * unit_uuid null
   *
   * UNIT:
   * tenant_id null
   * unit_uuid aktif
   */
  const ownership = React.useMemo(
    () => {
      if (mode === "TENANT") {
        return {
          tenant_id:
            tenantId ||
            entityId ||
            null,

          unit_uuid: null,
        };
      }

      return {
        tenant_id: null,

        unit_uuid:
          unitUuid ||
          entityId ||
          null,
      };
    },
    [
      mode,
      entityId,
      tenantId,
      unitUuid,
    ],
  );

  // ===================================================
  // VALID OWNERSHIP
  // ===================================================

  const hasValidOwnership =
    mode === "TENANT"
      ? Boolean(
          ownership.tenant_id,
        ) &&
        !ownership.unit_uuid
      : Boolean(
          ownership.unit_uuid,
        ) &&
        !ownership.tenant_id;

  // ===================================================
  // DP INPUT
  // ===================================================

  const [
    dpInput,
    setDpInput,
  ] = React.useState(
    formatMoneyInput(dp),
  );

  // ===================================================
  // SYNC DP FROM PARENT
  // ===================================================

  React.useEffect(() => {
    setDpInput(
      formatMoneyInput(dp),
    );
  }, [dp]);

  // ===================================================
  // DP NUMBER
  // ===================================================

  const dpNumber =
    parseMoney(
      dpInput,
    );

  // ===================================================
  // PAYMENT BALANCE
  // ===================================================

  const balance =
    Math.abs(
      total -
        dpNumber,
    );

  const isLebih =
    dpNumber > total;

  // ===================================================
  // DP CHANGE
  // ===================================================

  const handleDpChange = (
    value: string,
  ) => {
    const num =
      parseMoney(value);

    const formatted =
      formatMoneyInput(num);

    setDpInput(
      formatted,
    );

    onDpChange?.(num);
  };

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div
      className={cn(
        `
          grid
          grid-cols-1
          gap-4
          md:grid-cols-2
        `,
        className,
      )}
      data-order-mode={
        mode
      }
      data-entity-id={
        entityId
      }
      data-tenant-id={
        ownership.tenant_id ||
        ""
      }
      data-unit-uuid={
        ownership.unit_uuid ||
        ""
      }
    >
      {/* =================================================
          LEFT
      ================================================= */}

      <div />

      {/* =================================================
          RIGHT
      ================================================= */}

      <div
        className="
          space-y-3
          pl-0
        "
      >
        {/* =================================================
            BREAKDOWN
        ================================================= */}

        <div
          className="
            space-y-0.5
            border-b
            border-[var(--border-soft)]
            pb-3
            text-sm
          "
        >
          <KeyValueRow
            label="Sub Total"
            value={rp(
              subtotal,
            )}
          />

          {discount > 0 && (
            <KeyValueRow
              label="Discount"
              value={`- ${rp(
                discount,
              )}`}
              muted
            />
          )}

          {tax > 0 && (
            <KeyValueRow
              label={`PPN (${taxRate ?? 0}%)`}
              value={rp(
                tax,
              )}
            />
          )}

          {items?.map(
            (
              item,
              index,
            ) => (
              <KeyValueRow
                key={index}
                label={
                  item.label
                }
                value={
                  item.value
                }
              />
            ),
          )}

          {serviceFee > 0 && (
            <KeyValueRow
              label={`Service (${serviceRate ?? 0}%)`}
              value={rp(
                serviceFee,
              )}
            />
          )}
        </div>

        {/* =================================================
            PAYMENT SUMMARY
        ================================================= */}

        <div
          className="
            space-y-3
            pt-2
          "
        >
          {/* =================================================
              GRAND TOTAL
          ================================================= */}

          <div
            className="
              flex
              w-full
              items-center
              gap-4
            "
          >
            <div
              className="
                flex
                items-center
                gap-2
                text-base
                font-semibold
                text-[var(--fg)]
              "
            >
              <WalletCards
                size={18}
                className="
                  text-[var(--brand-primary)]
                "
              />

              <span>
                Grand Total
              </span>
            </div>

            <span
              className="
                ml-auto
                min-w-[200px]
                text-right
                text-xl
                font-bold
                text-teal-600
              "
            >
              {rp(total)}
            </span>
          </div>

          {/* =================================================
              UANG MUKA
          ================================================= */}

          <div
            className="
              flex
              w-full
              items-center
              gap-4
            "
          >
            <div
              className="
                flex
                shrink-0
                items-center
                gap-2
                text-base
                font-semibold
                text-[var(--fg)]
              "
            >
              <Banknote
                size={18}
                className="
                  text-[var(--brand-primary)]
                "
              />

              <span>
                Uang Muka
              </span>
            </div>

            <div
              className="
                ml-auto
                w-full
                min-w-[200px]
                max-w-[260px]
              "
            >
              <TextInput
                type="text"
                value={
                  dpInput
                }
                onChange={
                  handleDpChange
                }
                placeholder="Masukkan uang muka"
                icon={
                  <Banknote
                    size={18}
                  />
                }
                prefix="Rp"
                size="sm"
                variant="default"
                className="
                  text-right
                  font-semibold
                "
                disabled={
                  !hasValidOwnership
                }
              />
            </div>
          </div>

          {/* =================================================
              SISA / KELEBIHAN
          ================================================= */}

          <div
            className="
              mt-1
              flex
              w-full
              items-center
              gap-4
              border-t
              border-[var(--border-soft)]
              pt-3
            "
          >
            <div
              className="
                flex
                items-center
                gap-2
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              <WalletCards
                size={18}
                className={cn(
                  isLebih
                    ? "text-green-600"
                    : "text-red-600",
                )}
              />

              <span>
                {isLebih
                  ? "Kelebihan Pembayaran"
                  : "Sisa Pembayaran"}
              </span>
            </div>

            <span
              className={cn(
                `
                  ml-auto
                  min-w-[200px]
                  text-right
                  text-base
                  font-bold
                `,
                isLebih
                  ? "text-green-600"
                  : "text-red-600",
              )}
            >
              {isLebih
                ? "+ "
                : ""}
              {rp(
                balance,
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}