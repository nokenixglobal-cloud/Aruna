//============================================================================
// PosActionFooter.tsx (FINAL - CONSISTENT WITH ORDER FOOTER)
//============================================================================

"use client";

import { Printer, FileText } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function PosActionFooter({
  total,
  onPrint,
  onInvoice,
  onPay,
}: {
  total: number;
  onPrint: () => void;
  onInvoice: () => void;
  onPay: () => void; // 🔥 disederhanakan
}) {
  const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

  return (
    <div
      className="
        fixed bottom-0 left-0 w-full z-50
        backdrop-blur-xl
        bg-white/70 dark:bg-zinc-900/70
        border-t border-zinc-200/50 dark:border-zinc-700/50
        shadow-[0_-8px_30px_rgba(0,0,0,0.12)]
      "
    >
      <div
        className="
          max-w-7xl mx-auto px-6
          h-[84px]
          flex items-center justify-between
        "
      >
        {/* LEFT — BRAND */}
        <div className="flex items-center gap-2 opacity-50 text-xs">
          <span>KADIN Indonesia</span>
          <span>•</span>
          <span>Papua Barat Daya</span>
        </div>

        {/* CENTER — TOTAL */}
        <div className="flex flex-col items-center leading-tight">
          <span className="text-xs text-zinc-500">Total Pembayaran</span>
          <span className="text-2xl font-bold tracking-tight">
            {rupiah(total)}
          </span>
        </div>

        {/* RIGHT — ACTION */}
        <div className="flex items-center gap-3">

          {/* PRINT */}
          <ActionButton
            variant="ghost"
            className="flex items-center gap-2 opacity-70"
            onClick={onPrint}
          >
            <Printer size={16} />
          </ActionButton>

          {/* INVOICE */}
          <ActionButton
            variant="ghost"
            className="flex items-center gap-2 opacity-70"
            onClick={onInvoice}
          >
            <FileText size={16} />
          </ActionButton>

          {/* PRIMARY CTA */}
          <ActionButton
            className="
              bg-gradient-to-r from-indigo-600 to-purple-600
              hover:from-indigo-700 hover:to-purple-700
              text-white
              px-6 h-[48px]
              text-sm font-semibold
              rounded-xl
              shadow-lg
            "
            onClick={onPay}
          >
            Proses Pembayaran
          </ActionButton>

        </div>
      </div>
    </div>
  );
}