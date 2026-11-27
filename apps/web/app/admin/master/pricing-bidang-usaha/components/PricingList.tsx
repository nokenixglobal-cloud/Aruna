//======================================================
// apps/web/app/admin/master/pricing/components/PricingList.tsx
//======================================================

"use client";

import { useState } from "react";
import { Wallet } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconAction from "@/components/ui/buttons/IconAction";
import EmptyState from "./EmptyState";
import PricingRow from "./PricingRow";
import type { PricingListProps } from "../types/pricing.types";

/* =====================================================
   COMPONENT
===================================================== */

export default function PricingList({
  items,
  onEdit,
  onDelete,
}: PricingListProps) {

  const [
    isOpen,
    setIsOpen,
  ] = useState(false);

  /* =====================================================
     EMPTY
  ===================================================== */

  if (
    items.length === 0
  ) {
    return (
      <EmptyState />
    );
  }

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <GlassCard className="overflow-hidden">
      {/* ==========================================
          HEADER
      ========================================== */}

      <div
        className="
          flex
          items-center
          gap-3
          px-5
          py-3
          border-b
          border-[var(--border-soft)]
          font-semibold
        "
      >

        <IconAction
          variant={
            isOpen
              ? "chevron-down"
              : "chevron-right"
          }
          size="sm"
          style="ghost"
          title={
            isOpen
              ? "Tutup daftar Pricing"
              : "Buka daftar Pricing"
          }
          onClick={() =>
            setIsOpen(
              (prev) => !prev,
            )
          }
        />

        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
            <Wallet size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--fg)]">Daftar Pricing</h2>
            <p className="mt-0.5 text-xs font-normal text-[var(--text-soft)]">
              Harga langganan bulanan dan tahunan per bidang usaha.
            </p>
          </div>
        </div>

        <span
          className="
            ml-auto
            text-sm
            font-normal
            text-[var(--text-soft)]
          "
        >

          {items.length} Pricing
        </span>
      </div>

      {/* ==========================================
          BODY
      ========================================== */}

      {isOpen && (
        items.map(
          (item, index) => (
            <PricingRow
              key={item.bidangUsahaId}
              item={item}
              index={index}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ),
        )
      )}
    </GlassCard>
  );
}

