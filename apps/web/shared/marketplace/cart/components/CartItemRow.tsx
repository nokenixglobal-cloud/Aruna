"use client";

import { LoaderCircle, Minus, PackageCheck, Plus, ShoppingBag, Trash2, Weight } from "lucide-react";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import type { CartLine } from "../types/cart.types";
import { isAssembled, money } from "../utils/cart.utils";

export default function CartItemRow({ item, checked, busy, onCheckedChange, onQuantityChange }: {
  item: CartLine;
  checked: boolean;
  busy: boolean;
  onCheckedChange: (checked: boolean) => void;
  onQuantityChange: (qty: number) => void;
}) {
  const assembled = isAssembled(item);
  const spec = item.assembled_spec;
  const description = assembled
    ? `Ukuran ${spec?.width ?? "—"} × ${spec?.height ?? "—"}${spec?.depth ? ` × ${spec.depth}` : ""} ${spec?.unit || ""}`
    : item.variant_name ? `Varian: ${item.variant_name}` : `${money(item.price_snapshot)} per item`;

  return (
    <article className="grid gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] p-3 transition hover:border-[var(--brand-primary)]/25 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-4">
      <div className="flex min-w-0 items-center gap-3">
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${assembled ? "bg-amber-500/10 text-amber-700 dark:text-amber-300" : "bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"}`}>
          {assembled ? <PackageCheck size={21} /> : <ShoppingBag size={21} />}
        </div>
        <div className="min-w-0 flex-1">
          <CheckboxFilterItem
            label={item.product_name || (assembled ? "Produk rakitan" : "Produk")}
            description={<span className="block truncate">{description}</span>}
            checked={checked}
            onChange={onCheckedChange}
            size="sm"
            variant="soft"
            fullWidth
          />
          {!assembled && Number(item.product_weight_kg ?? 0) > 0 && <p className="ml-3 inline-flex items-center gap-1 text-[11px] text-[var(--text-soft)]"><Weight size={12} /> {Number(item.product_weight_kg).toLocaleString("id-ID", { maximumFractionDigits: 2 })} kg / item</p>}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-3 sm:justify-end sm:border-0 sm:pt-0">
        <div className="flex h-9 items-center gap-1 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/70 p-1" aria-label="Jumlah produk">
          <button type="button" disabled={busy || item.qty <= 1} onClick={() => onQuantityChange(item.qty - 1)} aria-label="Kurangi jumlah" className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--fg)] transition hover:bg-[var(--card)] hover:text-[var(--brand-primary)] disabled:opacity-40"><Minus size={14} /></button>
          <span className="w-7 text-center text-sm font-bold text-[var(--fg)]">{item.qty}</span>
          <button type="button" disabled={busy} onClick={() => onQuantityChange(item.qty + 1)} aria-label="Tambah jumlah" className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--fg)] transition hover:bg-[var(--card)] hover:text-[var(--brand-primary)] disabled:opacity-40"><Plus size={14} /></button>
        </div>
        <div className="min-w-28 text-right"><p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Subtotal</p><p className="mt-0.5 text-sm font-extrabold text-[var(--fg)]">{money(Number(item.subtotal || 0))}</p></div>
        <button type="button" disabled={busy} onClick={() => onQuantityChange(0)} aria-label={`Hapus ${item.product_name || "produk"}`} title="Hapus item" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--text-soft)] transition hover:bg-[var(--danger)]/10 hover:text-[var(--danger)] disabled:opacity-40">{busy ? <LoaderCircle size={17} className="animate-spin" /> : <Trash2 size={16} />}</button>
      </div>
    </article>
  );
}
