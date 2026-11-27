//======================================================
// apps/web/shared/unit-features/penjualan/components/PosHeader.tsx
//======================================================

"use client";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";

import {
  UserRound,
  ReceiptText,
} from "lucide-react";

import {
  formatCustomerName,
  formatPhone,
  formatWarehouse,
} from "../utils/formatter";

import { formatRupiah } from "../utils/currency";

import type { Customer } from "../types/customer";

//======================================================
// PROPS
//======================================================

interface PosHeaderProps {
  customer: Customer;
  grandTotal: number;
  onChangeCustomer?: () => void;
}

//======================================================
// COMPONENT
//======================================================

export default function PosHeader({
  customer,
  grandTotal,
  onChangeCustomer,
}: PosHeaderProps) {
  return (
    <GlassCard
      mode="soft"
      className="p-4 sm:p-5"
    >
      <div
        className="
          flex
          items-center
          justify-between
          gap-4
        "
      >
        {/* =================================================
            CUSTOMER
        ================================================= */}

        <div className="flex min-w-0 flex-1 items-center gap-3">
          <IconWrapper
            icon={UserRound}
            variant="primary"
            size={18}
            className="h-9 w-9 rounded-xl"
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <div
                className="
                  min-w-0
                  truncate
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {formatCustomerName(
                  customer?.name,
                )}
              </div>

              {onChangeCustomer && (
                <ActionButton
                  variant="ghost"
                  className="
                    h-auto
                    shrink-0
                    p-0
                    text-xs
                    text-[var(--primary)]
                    hover:bg-transparent
                    hover:text-[var(--primary)]
                  "
                  onClick={
                    onChangeCustomer
                  }
                >
                  Ganti
                </ActionButton>
              )}
            </div>

            <div
              className="
                mt-0.5
                truncate
                text-xs
                text-[var(--text-soft)]
              "
            >
              {formatPhone(
                customer?.phone,
              )}
              {" · "}
              {formatWarehouse(
                customer?.address,
              )}
            </div>
          </div>
        </div>

        {/* =================================================
            GRAND TOTAL
        ================================================= */}

        <div
          className="
            shrink-0
            text-right
          "
        >
          <div
            className="
              mb-0.5
              flex
              items-center
              justify-end
              gap-1.5
              text-xs
              text-[var(--text-soft)]
            "
          >
            <ReceiptText
              size={13}
            />

            <span>
              Grand Total
            </span>
          </div>

          <div
            className="
              text-xl
              font-bold
              tracking-tight
              text-[var(--primary)]
              sm:text-2xl
            "
          >
            {formatRupiah(
              grandTotal,
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

