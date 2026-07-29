//==================================================================
// D:\aruna\apps\web\components\company\units\orders\OrderFooter.tsx
//==================================================================

"use client";

import { Printer, FileText, Send, Save } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function OrderFooter({
  onPrint,
  onInvoice,
  onSaveDraft,
  onSendToKasir,
  loading = false,
  disabled = false,
}: {
  onPrint: () => void;
  onInvoice: () => void;
  onSaveDraft: () => void;
  onSendToKasir: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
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

        {/* RIGHT — ACTION */}
        <div className="flex items-center gap-3 ml-auto">

          {/* PRINT */}
          <ActionButton
            variant="ghost"
            className="flex items-center gap-2 opacity-70"
            onClick={onPrint}
            disabled={loading}
          >
            <Printer size={16} />
          </ActionButton>

          {/* INVOICE */}
          <ActionButton
            variant="ghost"
            className="flex items-center gap-2 opacity-70"
            onClick={onInvoice}
            disabled={loading}
          >
            <FileText size={16} />
          </ActionButton>

          {/* SAVE DRAFT */}
          <ActionButton
            variant="outline"
            className="flex items-center gap-2"
            onClick={onSaveDraft}
            disabled={disabled || loading}
            loading={loading}
          >
            <Save size={16} />
            Simpan Draft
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
              flex items-center gap-2
            "
            onClick={onSendToKasir}
            disabled={disabled || loading}
            loading={loading}
          >
            <Send size={16} />
            Kirim ke Kasir
          </ActionButton>

        </div>
      </div>
    </div>
  );
}