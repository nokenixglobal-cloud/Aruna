//======================================================
// apps/web/app/admin/master/pricing-addon-module/components/PricingList.tsx
//======================================================

"use client";

import {
  useState,
} from "react";

import {
  Puzzle,
} from "lucide-react";

import GlassCard
  from "@/components/ui/cards/GlassCard";

import IconAction
  from "@/components/ui/buttons/IconAction";

import EmptyState
  from "./EmptyState";

import PricingRow
  from "./PricingRow";

import type {
  PricingAddonListProps,
} from "../types/pricing-addon.types";


/* =====================================================
   COMPONENT
===================================================== */

export default function PricingList({

  items,

  onEdit,

  onDelete,

}: PricingAddonListProps) {

  const [
    isOpen,
    setIsOpen,
  ] = useState(false);


  /* ===================================================
     EMPTY
  =================================================== */

  if (
    items.length === 0
  ) {

    return (

      <EmptyState />

    );

  }


  /* ===================================================
     RENDER
  =================================================== */

  return (

    <GlassCard
      className="
        overflow-hidden
      "
    >

      {/* ==========================================
          HEADER
      ========================================== */}

      <div
        className="
          flex
          items-center
          gap-3
          border-b
          border-[var(--border-soft)]
          px-5
          py-3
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
              ? "Tutup daftar Pricing Add-on"
              : "Buka daftar Pricing Add-on"
          }

          onClick={() =>
            setIsOpen(
              (
                prev,
              ) =>
                !prev,
            )
          }

        />


        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
            <Puzzle size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--fg)]">Daftar Pricing Add-on</h2>
            <p className="mt-0.5 text-xs font-normal text-[var(--text-soft)]">
              Harga langganan bulanan dan tahunan per Add-on Module.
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

          {items.length} Add-on

        </span>

      </div>


      {/* ==========================================
          BODY
      ========================================== */}

      {isOpen && (

        items.map(
          (
            item,
            index,
          ) => (

					<PricingRow
						key={item.addonModuleId}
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