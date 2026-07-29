//==================================================================
// D:\aruna\apps\web\components\company\units\orders\TotalsOrder.tsx
//==================================================================

"use client";

import React from "react";
import { cn } from "@/lib/utils";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import TextInput from "@/components/ui/forms/TextInput";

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

  taxRate?: number;
  serviceRate?: number;

  dp?: number;
  onDpChange?: (val: number) => void;

  className?: string;
};

const rp = (n?: number) =>
  `Rp ${Number(n || 0).toLocaleString("id-ID", {
    maximumFractionDigits: 0,
  })}`;

export default function TotalsOrder({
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
}: Props) {

  const [dpInput, setDpInput] = React.useState(
    dp ? dp.toLocaleString("id-ID") : ""
  );

  const dpNumber = Number(dpInput.replace(/\./g, "") || 0);

  const sisa = Math.abs(total - dpNumber);
  const isLebih = dpNumber > total;

  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 gap-4", className)}>
      
      {/* LEFT */}
      <div />

      {/* RIGHT */}
      <div className="pl-0 space-y-2">

        {/* BREAKDOWN */}
        <div className="space-y-0.5 border-b pb-3 text-sm">

          <KeyValueRow label="Sub Total" value={rp(subtotal)} />

          {discount > 0 && (
            <KeyValueRow
              label="Discount"
              value={`- ${rp(discount)}`}
              muted
            />
          )}

          {tax > 0 && (
            <KeyValueRow
              label={`PPN (${taxRate ?? 0}%)`}
              value={rp(tax)}
            />
          )}

          {items?.map((item, i) => (
            <KeyValueRow key={i} label={item.label} value={item.value} />
          ))}

          {serviceFee > 0 && (
            <KeyValueRow
              label={`Service (${serviceRate ?? 0}%)`}
              value={rp(serviceFee)}
            />
          )}
        </div>

        {/* GRAND TOTAL */}
        <div className="pt-2 space-y-2">

          {/* GRAND TOTAL */}
          <div className="flex items-center w-full">
            <span className="text-base font-semibold text-gray-700">
              Grand Total
            </span>

            <span className="ml-auto min-w-[200px] text-right text-xl font-bold text-teal-600">
              {rp(total)}
            </span>
          </div>

          {/* UANG MUKA */}
          <div className="flex items-center w-full text-sm text-gray-700">
            <span className="font-semibold text-base text-gray-800">
              Uang Muka
            </span>

            <div className="ml-auto min-w-[200px]">
              <TextInput
                value={dpInput}
                onChange={(val) => {
                  const raw = String(val).replace(/[^\d]/g, "");
                  const num = Number(raw || 0);

                  const formatted = raw
                    ? num.toLocaleString("id-ID")
                    : "";

                  setDpInput(formatted);
                  onDpChange?.(num);
                }}
                className="text-right font-semibold !text-xl h-[52px]"
                placeholder="0"
              />
            </div>
          </div>

          {/* SISA / KELEBIHAN */}
          <div className="flex items-center w-full text-base font-bold border-t pt-2 mt-1">
            <span>
              {isLebih ? "Kelebihan Pembayaran" : "Sisa Pembayaran"}
            </span>

            <span
              className={cn(
                "ml-auto min-w-[200px] text-right",
                isLebih ? "text-green-600" : "text-red-600"
              )}
            >
              {isLebih ? "+ " : ""}
              {rp(sisa)}
            </span>
          </div>

        </div>

      </div>
    </div>
  );
}