"use client";

import { ArrowRight, CheckCircle2, Weight } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from '@/components/ui/buttons/ActionButton';
import { money } from "../utils/cart.utils";

export default function CartSummary({ totals, selectedCount, onCheckout }: {
  totals: { subtotal: number; quantity: number; actualWeightKg: number; billableWeightKg: number; hasMissingWeight: boolean; hasAssembled: boolean };
  selectedCount: number;
  onCheckout: () => void;
}) {
  return (
    <GlassCard className="!overflow-hidden !rounded-3xl !p-0 lg:sticky lg:top-24">
      <div className="bg-gradient-to-br from-[var(--brand-primary-soft)] to-[var(--card)] p-5 sm:p-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-[var(--card)]/80 px-3 py-1.5 text-xs font-semibold text-[var(--brand-primary)]"><CheckCircle2 size={14} /> Siap checkout</span>
        <h2 className="mt-3 text-xl font-extrabold text-[var(--fg)]">Ringkasan pilihan</h2>
        <p className="mt-1 text-sm text-[var(--text-soft)]">{selectedCount} item dipilih</p>
      </div>
      <div className="space-y-4 p-5 sm:p-6">
        {!totals.hasAssembled && <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/70 p-4"><div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]"><Weight size={15} /> Perkiraan berat pesanan</div><p className="mt-2 text-lg font-extrabold text-[var(--fg)]">{totals.hasMissingWeight ? "Belum lengkap" : `${totals.actualWeightKg.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kg`}</p>{!totals.hasMissingWeight && <p className="mt-1 text-xs text-[var(--text-soft)]">Berat tarif kurir: <strong className="text-[var(--brand-primary)]">{totals.billableWeightKg} kg</strong> setelah pembulatan.</p>}</div>}
        <div className="space-y-3 border-t border-[var(--border-soft)] pt-4"><div className="flex justify-between gap-3 text-sm"><span className="text-[var(--text-soft)]">Subtotal pilihan</span><strong className="text-[var(--fg)]">{money(totals.subtotal)}</strong></div><div className="flex justify-between gap-3 text-sm"><span className="text-[var(--text-soft)]">Pengiriman</span><span className="text-right text-xs text-[var(--text-soft)]">Dihitung saat checkout per toko</span></div><div className="flex justify-between gap-3 border-t border-[var(--border-soft)] pt-3"><span className="font-bold text-[var(--fg)]">Total sementara</span><strong className="text-lg font-extrabold text-[var(--brand-primary)]">{money(totals.subtotal)}</strong></div></div>
        <p className="text-xs leading-5 text-[var(--text-soft)]">Tarif pengiriman dihitung berdasarkan alamat tujuan dan berat item yang dipilih dari setiap toko.</p>
        <ActionButton type="button" variant="primary" className="w-full !py-3.5" disabled={selectedCount === 0} onClick={onCheckout}>
          Checkout {selectedCount > 0 ? `${selectedCount} item` : "pilihan"} <ArrowRight size={16} />
        </ActionButton>
      </div>
    </GlassCard>
  );
}