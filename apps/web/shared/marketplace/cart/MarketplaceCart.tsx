"use client";

import { useRouter } from "next/navigation";
import { AlertCircle, RefreshCw, ShoppingBag } from "lucide-react";
import EmptyState from "@/components/ui/common/EmptyState";
import { useMarketplaceCart } from "./hooks/useMarketplaceCart";
import CartStoreCard from "./components/CartStoreCard";
import CartSummary from "./components/CartSummary";
import CartRecentOrders from "./components/CartRecentOrders";
import CartEmptyState from "./components/CartEmptyState";
import type { CartStoreView } from "./types/cart.types";

export default function MarketplaceCart() {
  const router = useRouter();
  const { stores, orders, selectedIds, totals, loading, error, busyKey, toggleItem, toggleStore, updateLine, refresh } = useMarketplaceCart();
  const selectedCount = selectedIds.size;
  const itemCount = stores.reduce((sum, store) => sum + store.items.reduce((lineSum, item) => lineSum + item.qty, 0), 0);

  const goToCheckout = () => {
    const selection = stores
      .filter((store) => store.selectedCount > 0)
      .map((store) => ({
        cart_id: store.cart_id,
        item_ids: store.items.flatMap((line) => line.ids.filter((id) => selectedIds.has(id))),
      }));
    sessionStorage.setItem("buyer_checkout_selection", JSON.stringify(selection));
    router.push("/buyer/checkout");
  };

  if (loading) return <div className="space-y-6 px-2 pb-24 text-[var(--fg)]"><EmptyState title="Memuat keranjang" description="Mengambil produk dari toko Anda..." /></div>;

  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <header className="relative isolate overflow-hidden rounded-[30px] border border-[var(--brand-primary)]/20 bg-[var(--card)] shadow-sm">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[var(--brand-primary-soft)] via-[var(--card)] to-[var(--surface-soft)]" />
        <div className="pointer-events-none absolute -right-12 -top-24 -z-10 h-64 w-64 rounded-full bg-[var(--brand-primary)]/10 blur-3xl" />
        <div className="flex flex-col gap-5 p-5 sm:p-7 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--brand-primary)]/20 bg-[var(--card)]/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-[var(--brand-primary)]"><ShoppingBag size={14} /> Marketplace</span>
            <h1 className="mt-4 text-3xl font-black tracking-tight text-[var(--fg)] sm:text-4xl">Keranjang belanja</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--text-soft)]">Pilih produk dari toko yang ingin Anda checkout. Anda dapat memilih seluruh toko atau item tertentu.</p>
          </div>
          {stores.length > 0 && <div className="flex flex-wrap gap-3">
            <div className="min-w-32 rounded-2xl border border-[var(--border-soft)] bg-[var(--card)]/80 px-4 py-3 backdrop-blur"><p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-soft)]">Semua item</p><p className="mt-1 text-xl font-extrabold text-[var(--fg)]">{itemCount}</p></div>
            <div className="min-w-40 rounded-2xl border border-[var(--brand-primary)]/20 bg-[var(--brand-primary)]/5 px-4 py-3"><p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-soft)]">Pilihan checkout</p><p className="mt-1 text-xl font-extrabold text-[var(--brand-primary)]">{selectedCount} item</p></div>
          </div>}
        </div>
      </header>

      {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--danger)]/30 bg-[var(--danger)]/10 px-4 py-3 text-sm text-[var(--danger)]"><span className="inline-flex items-center gap-2"><AlertCircle size={17} /> {error}</span><button type="button" onClick={() => void refresh(true)} className="inline-flex items-center gap-2 rounded-lg px-2 py-1 font-semibold hover:bg-[var(--danger)]/10"><RefreshCw size={14} /> Coba lagi</button></div>}

      {stores.length > 0 ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_440px]">
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-3 px-1"><div><h2 className="text-lg font-bold text-[var(--fg)]">Produk pilihanmu</h2><p className="mt-1 text-sm text-[var(--text-soft)]">Keranjangmu dikelompokkan berdasarkan toko.</p></div><span className="rounded-full bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--text-soft)]">{stores.length} toko</span></div>
            {stores.map((store: CartStoreView) => (
              <CartStoreCard
                key={store.cart_id}
                store={store}
                selectedIds={selectedIds}
                busyKey={busyKey}
                onStoreChecked={(checked) => toggleStore(store, checked)}
                onItemChecked={(ids, checked) => toggleItem(ids, checked)}
                onQuantityChange={(ids, groupKey, qty) => updateLine(ids, groupKey, qty)}
              />
            ))}
          </section>
          <CartSummary totals={totals} selectedCount={selectedCount} onCheckout={goToCheckout} />
        </div>
      ) : (
        <>
          <CartEmptyState />
          <CartRecentOrders orders={orders} />
        </>
      )}

    </div>
  );
}
