"use client";

import { ShieldCheck } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import { PaymentMethodSelector } from "@/shared/marketplace/payment";
import type { CheckoutPaymentChoice, SystemCheckoutBankAccount, SystemCheckoutPaymentMethod } from "../types/checkout.types";

export default function CheckoutPaymentSection({
  methods,
  bankAccounts,
  value,
  onChange,
}: {
  methods: SystemCheckoutPaymentMethod[];
  bankAccounts: SystemCheckoutBankAccount[];
  value: CheckoutPaymentChoice;
  onChange: (value: CheckoutPaymentChoice) => void;
}) {
  return <GlassCard className="space-y-5 p-5 sm:p-6">
    <PaymentMethodSelector
      methods={methods}
      bankAccounts={bankAccounts}
      value={value}
      onChange={onChange}
      description="Pilih metode pembayaran System yang tersedia untuk pesanan ini."
    />
    <p className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs leading-5 text-[var(--text-soft)]"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-[var(--primary)]" />Checkout masih dalam mode simulasi. Detail metode dan rekening mengikuti data System, tetapi jangan melakukan transfer nyata sampai integrasi dan konfirmasi pembayaran diaktifkan.</p>
  </GlassCard>;
}
