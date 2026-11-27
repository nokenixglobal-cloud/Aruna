//=========================================================
// apps\web\shared\unit-features\penjualan\components\TotalsSection.tsx
//=========================================================

"use client";

import React from "react";
import { cn } from "@/lib/utils";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import {
  formatRupiah,
} from "../utils/currency";

interface TotalsSectionProps {
  subtotal?: number;
  discount?: number;
  tax?: number;
  serviceFee?: number;
  total?: number;
  items?: {
    label: string;
    value: string;
  }[];
  taxRate?: number;     // contoh: 11
  serviceRate?: number; // contoh: 5

  className?: string;
};

export default function TotalsSection({
  subtotal = 0,
  discount = 0,
  tax = 0,
  serviceFee = 0,
  items,
  total = 0,

  taxRate,
  serviceRate,

  className,
}: TotalsSectionProps) {
  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 gap-4", className)}>

      {/* LEFT (kosong, jaga layout tetap sama) */}
      <div />

      {/* RIGHT (SUMMARY) */}
      <div className="space-y-0.5 pl-20">

        {/* SUBTOTAL */}
        <KeyValueRow label="Sub Total" value={formatRupiah(subtotal)} />

        {/* DISCOUNT */}
        {discount > 0 && (
          <KeyValueRow
            label="Discount"
            value={`- ${formatRupiah(discount)}`}
            muted
          />
        )}

        {/* PPN */}
        {tax > 0 && (
          <KeyValueRow
            label={`PPN (${taxRate ?? 0}%)`}
            value={formatRupiah(tax)}
          />
        )}

        {items?.map((item, i) => (
          <KeyValueRow key={i} label={item.label} value={item.value} />
        ))}
        
        {/* SERVICE */}
        {serviceFee > 0 && (
          <KeyValueRow
            label={`Service (${serviceRate ?? 0}%)`}
            value={formatRupiah(serviceFee)}
          />
        )}

      </div>
    </div>
  );
}