//============================================================
//apps\web\shared\marketplace\checkout\components\CheckoutItemRow.tsx
//============================================================

import { Minus, Plus, Ruler, Trash2 } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from '@/components/ui/cards/GlassCard';
import type { CheckoutLine } from "../types/checkout.types";
import { isAssembledCartLine, money } from "../utils/checkout.utils";

export default function CheckoutItemRow({ item, updating, updatingAny, onQuantityChange }: {
  item: CheckoutLine;
  updating: boolean;
  updatingAny: boolean;
  onQuantityChange: (item: CheckoutLine, qty: number) => void;
}) {
  const isAssembled = isAssembledCartLine(item);
  const quantityControl = <div className="flex h-9 items-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-1">
    <ActionButton type="button" variant="ghost" size="xs" icon={Minus} disabled={updating || item.qty <= 1} aria-label={`Kurangi jumlah ${item.product_name || "produk"}`} onClick={() => onQuantityChange(item, item.qty - 1)} className="!h-7 !w-7 !p-0" />
    <span className="w-8 text-center text-xs font-bold text-[var(--fg)]">{item.qty}</span>
    <ActionButton type="button" variant="ghost" size="xs" icon={Plus} disabled={updating} aria-label={`Tambah jumlah ${item.product_name || "produk"}`} onClick={() => onQuantityChange(item, item.qty + 1)} className="!h-7 !w-7 !p-0" />
  </div>;
  const removeButton = <ActionButton type="button" variant="ghost" size="xs" icon={Trash2} loading={updating} disabled={updatingAny} aria-label={`Hapus ${item.product_name || "produk"}`} onClick={() => onQuantityChange(item, 0)} className="!p-2 text-red-500 hover:bg-red-500/10" />;

  if (isAssembled) {
    const dimensions = item.assembled_spec ?? {};
    const dimensionParts = [dimensions.width ? `P ${dimensions.width}` : "", dimensions.height ? `L ${dimensions.height}` : "", dimensions.depth ? `T ${dimensions.depth}` : ""].filter(Boolean);
    return <article className="my-3 overflow-hidden rounded-2xl border border-amber-300/70 bg-gradient-to-br from-amber-50 to-orange-50/70 shadow-sm dark:border-amber-400/20 dark:from-amber-500/10 dark:to-orange-500/5">
      <div className="flex items-start gap-3 p-4"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"><Ruler size={20} /></div><div className="min-w-0 flex-1"><span className="inline-flex rounded-full bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-200">Produk rakitan · Harga sesuai ukuran</span><h3 className="mt-2 font-bold text-[var(--fg)]">{item.product_name || "Produk Rakitan"}</h3><div className="mt-3 flex flex-wrap gap-2">{dimensionParts.length ? dimensionParts.map((part) => <span key={part} className="rounded-lg border border-amber-300/60 bg-white/70 px-2.5 py-1.5 text-xs font-semibold text-amber-950 dark:border-amber-400/20 dark:bg-black/10 dark:text-amber-100">{part} {dimensions.unit || ""}</span>) : <span className="text-xs text-amber-900/70 dark:text-amber-100/70">Ukuran tidak tersedia</span>}</div><p className="mt-2 text-xs text-amber-900/70 dark:text-amber-100/70">Harga dihitung berdasarkan ukuran dan jumlah pesanan.</p></div>{removeButton}</div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-amber-300/60 bg-white/50 px-4 py-3 dark:border-amber-400/15 dark:bg-black/10"><div className="flex items-center gap-3"><span className="text-xs font-medium text-[var(--text-soft)]">Jumlah</span>{quantityControl}</div><div className="text-right"><p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Subtotal rakitan</p><strong className="text-base text-amber-800 dark:text-amber-200">{money(Number(item.subtotal))}</strong></div></div>
    </article>;
  }

  return <GlassCard mode="soft" className="my-3 !p-0">
    <article className="flex flex-col gap-3 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1"><p className="font-semibold text-[var(--fg)]">{item.product_name || "Produk"}</p>{item.variant_name && <p className="mt-1 text-xs text-[var(--text-soft)]">Varian: {item.variant_name}</p>}<p className="mt-1 text-xs text-[var(--text-soft)]">{money(item.qty ? Number(item.subtotal) / Number(item.qty) : Number(item.price_snapshot))} / item</p>{Number(item.product_weight_kg ?? 0) > 0 && <p className="mt-1 text-xs text-[var(--text-soft)]">Berat: {Number(item.product_weight_kg).toLocaleString("id-ID", { maximumFractionDigits: 2 })} kg × {item.qty}</p>}</div>
      <div className="flex items-center justify-between gap-3 sm:justify-end">{quantityControl}<strong className="min-w-24 whitespace-nowrap text-right text-[var(--fg)]">{money(Number(item.subtotal))}</strong>{removeButton}</div>
    </article>
  </GlassCard>;
}
