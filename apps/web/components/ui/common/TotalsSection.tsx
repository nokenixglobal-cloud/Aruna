//=========================================================
// D:\aruna\apps\web\components\ui\common\TotalsSection.tsx
//=========================================================

"use client";

import React from "react";
import { cn } from "@/lib/utils";
import KeyValueRow from "./KeyValueRow";

type Props = {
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

const rp = (n?: number) =>
  `Rp ${Number(n || 0).toLocaleString("id-ID")}`;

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
}: Props) {
  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 gap-4", className)}>

      {/* LEFT (kosong, jaga layout tetap sama) */}
      <div />

      {/* RIGHT (SUMMARY) */}
      <div className="space-y-0.5 pl-20">

        {/* SUBTOTAL */}
        <KeyValueRow label="Sub Total" value={rp(subtotal)} />

        {/* DISCOUNT */}
        {discount > 0 && (
          <KeyValueRow
            label="Discount"
            value={`- ${rp(discount)}`}
            muted
          />
        )}

        {/* PPN */}
        {tax > 0 && (
          <KeyValueRow
            label={`PPN (${taxRate ?? 0}%)`}
            value={rp(tax)}
          />
        )}

        {items?.map((item, i) => (
          <KeyValueRow key={i} label={item.label} value={item.value} />
        ))}
        
        {/* SERVICE */}
        {serviceFee > 0 && (
          <KeyValueRow
            label={`Service (${serviceRate ?? 0}%)`}
            value={rp(serviceFee)}
          />
        )}

      </div>
    </div>
  );
}