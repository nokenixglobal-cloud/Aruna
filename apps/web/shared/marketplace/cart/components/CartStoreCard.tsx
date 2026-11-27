"use client";

import Link from "next/link";
import { ArrowUpRight, MapPin, Store } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import type { CartStoreView } from "../types/cart.types";
import CartItemRow from "./CartItemRow";
import { money } from "../utils/cart.utils";

export default function CartStoreCard({ store, selectedIds, busyKey, onStoreChecked, onItemChecked, onQuantityChange }: {
  store: CartStoreView;
  selectedIds: Set<string>;
  busyKey: string | null;
  onStoreChecked: (checked: boolean) => void;
  onItemChecked: (itemIds: string[], checked: boolean) => void;
  onQuantityChange: (itemIds: string[], groupKey: string, qty: number) => void;
}) {
  const selectedSubtotal = store.items.reduce((sum, item) => item.ids.some((id) => selectedIds.has(id)) ? sum + Number(item.subtotal || 0) : sum, 0);

  return (
    <GlassCard mode="soft" className="space-y-5 !rounded-3xl !p-5 sm:!p-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-soft)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2">
          <CheckboxFilterItem
            label={
              <Link
                href={store.href}
                onClick={(event) => event.stopPropagation()}
                className="group inline-flex min-w-0 items-center gap-1.5 font-bold text-[var(--fg)] hover:text-[var(--brand-primary)]"
              >
                <span className="truncate">{store.name}</span>
                <ArrowUpRight size={14} className="shrink-0 opacity-60 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
              </Link>
            }
            description={
              <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1">
                <MapPin size={13} className="shrink-0 text-[var(--brand-primary)]" />
                <span>{[store.kabupaten_name, store.provinsi_name].filter(Boolean).join(" - ") || "Lokasi penjual belum dilengkapi"}</span>
                {store.shipping_postal_code && <span className="rounded-full bg-[var(--brand-primary-soft)] px-2 py-0.5 font-semibold text-[var(--brand-primary)]">{store.shipping_postal_code}</span>}
                <span className="text-[var(--text-soft)]">· {store.selectedCount}/{store.items.length} produk dipilih</span>
              </span>
            }
            icon={<Store size={17} />}
            checked={store.allSelected}
            indeterminate={store.partiallySelected}
            onChange={onStoreChecked}
            size="sm"
            variant="soft"
          />
        </div>
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-soft)]">{store.items.length} produk</span>
          <div className="text-right"><p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Subtotal dipilih</p><p className="text-sm font-extrabold text-[var(--brand-primary)]">{money(selectedSubtotal)}</p></div>
        </div>
      </div>
      <div className="space-y-3">
        {store.items.map((item) => (
          <CartItemRow
            key={item.groupKey}
            item={item}
            checked={item.ids.some((id) => selectedIds.has(id))}
            busy={busyKey === item.groupKey}
            onCheckedChange={(checked) => onItemChecked(item.ids, checked)}
            onQuantityChange={(qty) => onQuantityChange(item.ids, item.groupKey, qty)}
          />
        ))}
      </div>
    </GlassCard>
  );
}
