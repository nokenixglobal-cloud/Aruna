//============================================================
//apps\web\shared\marketplace\checkout\components\CheckoutOrderSummary.tsx
//============================================================

import {
  AlertCircle,
  CheckCircle2,
  Package,
  ReceiptText,
  ShieldCheck,
  Store,
  Truck,
  Weight,
} from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import type { CheckoutFeeEstimate, CheckoutLine, CheckoutStore, StoreShipping } from "../types/checkout.types";
import { money } from "../utils/checkout.utils";
import CheckoutItemRow from "./CheckoutItemRow";

type Props = {
  items: CheckoutLine[];
  stores: CheckoutStore[];
  shippingByStore: Record<string, StoreShipping>;
  feesByStore: Record<string, CheckoutFeeEstimate>;
  marketplaceFeeTotal: number;
  subtotal: number;
  shippingTotal: number;
  actualWeightKg: number;
  billableWeightKg: number;
  missingProductWeight: boolean;
  hasAssembled: boolean;
  cartError: string;
  updatingItem: string | null;
  onQuantityChange: (item: CheckoutLine, qty: number) => void;
};

export default function CheckoutOrderSummary({
  items,
  stores,
  shippingByStore,
  feesByStore,
  marketplaceFeeTotal,
  subtotal,
  shippingTotal,
  actualWeightKg,
  billableWeightKg,
  missingProductWeight,
  hasAssembled,
  cartError,
  updatingItem,
  onQuantityChange,
}: Props) {
  const itemCount = items.reduce((total, item) => total + Number(item.qty || 0), 0);
  const hasShippingPending = stores.some((store) => {
    const shipping = shippingByStore[store.cart_id];
    if (!shipping || shipping.loading || shipping.manualQuote) return true;
    const options = (shipping.services.length ? shipping.services : shipping.rates)
      .filter((rate) => rate.available !== false);
    return options.length === 0 || !shipping.selectedRate;
  });

  return (
    <aside className="h-fit lg:sticky lg:top-24">
      <GlassCard className="!overflow-hidden !rounded-[1.75rem] !p-0">
        <header className="relative overflow-hidden border-b border-[var(--border-soft)] bg-gradient-to-br from-[var(--primary)]/12 via-[var(--card)] to-[var(--card)] px-5 py-5 sm:px-6">
          <div className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full bg-[var(--primary)]/10 blur-3xl" />
          <div className="relative flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--primary)]/15 bg-[var(--primary)]/10 text-[var(--primary)] shadow-sm">
              <ReceiptText size={21} strokeWidth={1.8} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--primary)]">Checkout</p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-[var(--fg)]">Ringkasan pesanan</h2>
              <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Pastikan produk dan rincian pembayaran sudah sesuai.</p>
            </div>
            <div className="shrink-0 rounded-xl border border-[var(--border-soft)] bg-[var(--card)]/80 px-3 py-2 text-right shadow-sm">
              <p className="text-lg font-extrabold leading-none text-[var(--fg)]">{itemCount}</p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Item</p>
            </div>
          </div>
        </header>

        {cartError && (
          <div role="alert" className="mx-5 mt-4 flex gap-2.5 rounded-2xl border border-red-500/20 bg-red-500/8 p-3.5 text-sm text-red-700 dark:text-red-300 sm:mx-6">
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            <span>{cartError}</span>
          </div>
        )}

        <section className="px-5 pb-2 pt-5 sm:px-6">
          <div className="mb-1 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--fg)]">
              <Package size={16} className="text-[var(--primary)]" />
              Produk yang dipesan
            </div>
            <span className="text-[10px] font-medium text-[var(--text-soft)]">{items.length} jenis produk</span>
          </div>
          <div className="divide-y divide-[var(--border-soft)]">
            {items.map((item) => (
              <CheckoutItemRow
                key={item.groupKey}
                item={item}
                updating={updatingItem === item.groupKey}
                updatingAny={Boolean(updatingItem)}
                onQuantityChange={onQuantityChange}
              />
            ))}
          </div>
        </section>

        <section className="space-y-4 border-t border-[var(--border-soft)] px-5 py-5 sm:px-6">
          {!hasAssembled && (
            <div className={`overflow-hidden rounded-2xl border ${missingProductWeight ? "border-amber-400/40 bg-amber-500/5" : "border-[var(--border-soft)] bg-[var(--surface-soft)]/60"}`}>
              <div className="flex items-center gap-2.5 px-4 pt-3.5">
                <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${missingProductWeight ? "bg-amber-500/10 text-amber-700 dark:text-amber-300" : "bg-[var(--primary)]/10 text-[var(--primary)]"}`}>
                  {missingProductWeight ? <AlertCircle size={16} /> : <Weight size={16} />}
                </div>
                <p className="text-xs font-bold text-[var(--fg)]">Informasi berat</p>
              </div>
              <div className="px-4 pb-4 pt-2">
                {missingProductWeight ? (
                  <p className="text-xs leading-5 text-amber-800 dark:text-amber-200">Sebagian produk belum memiliki data berat. Tarif pengiriman mungkin perlu dikonfirmasi.</p>
                ) : (
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-medium text-[var(--text-soft)]">Berat aktual</p>
                      <p className="mt-0.5 text-sm font-bold text-[var(--fg)]">{actualWeightKg.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kg</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-medium text-[var(--text-soft)]">Berat tarif kurir</p>
                      <p className="mt-0.5 text-sm font-extrabold text-[var(--primary)]">{billableWeightKg} kg</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              <ReceiptText size={14} /> Rincian biaya
            </div>
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-[var(--text-soft)]">Subtotal produk</span>
              <span className="font-semibold tabular-nums text-[var(--fg)]">{money(subtotal)}</span>
            </div>

            {stores.map((store) => {
              const shipping = shippingByStore[store.cart_id];
              const rate = shipping?.selectedRate;
              const fee = feesByStore[store.cart_id];
              const availableRates = (shipping?.services.length ? shipping.services : shipping?.rates ?? [])
                .filter((option) => option.available !== false);
              const shippingLabel = rate
                ? `${rate.courier_name || rate.courier_code || "Kurir"}${rate.courier_service_name ? ` · ${rate.courier_service_name}` : ""}`
                : shipping?.loading
                  ? "Menghitung tarif"
                  : shipping?.manualQuote
                    ? "Konfirmasi penjual"
                    : availableRates.length
                      ? "Pilih layanan"
                      : "Tarif belum tersedia";
              const shippingAmount = rate
                ? money(Number(rate.price || 0))
                : shipping?.loading
                  ? "Memuat…"
                  : shipping?.manualQuote
                    ? "Dikonfirmasi nanti"
                    : availableRates.length
                      ? "Belum dipilih"
                      : "—";

              return (
                <div key={store.cart_id} className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/40 px-3.5 py-3">
                  <div className="mb-2.5 flex items-center gap-2 text-[11px] font-bold text-[var(--fg)]">
                    <Store size={14} className="shrink-0 text-[var(--primary)]" />
                    <span className="min-w-0 truncate">{store.name}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3 text-xs">
                      <span className="flex min-w-0 items-start gap-1.5 text-[var(--text-soft)]">
                        <Truck size={13} className="mt-0.5 shrink-0" />
                        <span className="min-w-0">Ongkos kirim <span className="block truncate text-[10px]">{shippingLabel}</span></span>
                      </span>
                      <span className="shrink-0 text-right font-semibold tabular-nums text-[var(--fg)]">{shippingAmount}</span>
                    </div>
                    <div className="flex items-start justify-between gap-3 text-xs">
                      <span className="min-w-0 text-[var(--text-soft)]">Biaya admin <span className="block text-[10px]">ditanggung penjual</span></span>
                      <span className="shrink-0 text-right font-medium tabular-nums text-[var(--text-soft)]">
                        {fee?.loading ? "Menghitung…" : fee?.failed ? "Gagal dimuat" : fee?.enabled ? money(Number(fee.fee_amount || 0)) : "Tidak dikenakan"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {marketplaceFeeTotal > 0 && (
            <div className="flex gap-2 rounded-xl bg-[var(--surface-soft)]/70 px-3 py-2.5 text-[10px] leading-4 text-[var(--text-soft)]">
              <ShieldCheck size={14} className="mt-0.5 shrink-0 text-emerald-600" />
              <p>Biaya admin penjual {money(marketplaceFeeTotal)} tidak menambah tagihan Anda.</p>
            </div>
          )}

          <div className={`relative overflow-hidden rounded-2xl border p-4 ${hasShippingPending ? "border-amber-400/30 bg-gradient-to-br from-amber-500/10 via-[var(--card)] to-[var(--card)]" : "border-[var(--primary)]/20 bg-gradient-to-br from-[var(--primary)]/12 via-[var(--card)] to-[var(--card)]"}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  {hasShippingPending ? <AlertCircle size={14} className="text-amber-600" /> : <CheckCircle2 size={14} className="text-emerald-600" />}
                  <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[var(--text-soft)]">
                    {hasShippingPending ? "Estimasi sementara" : "Total pembayaran"}
                  </p>
                </div>
                <p className="mt-2 text-[10px] leading-4 text-[var(--text-soft)]">
                  {hasShippingPending ? "Total dapat berubah setelah ongkir dikonfirmasi." : "Sudah termasuk ongkos kirim terpilih."}
                </p>
              </div>
              <p className="shrink-0 text-right text-xl font-extrabold tracking-tight text-[var(--primary)] sm:text-2xl">{money(subtotal + shippingTotal)}</p>
            </div>
          </div>

          <p className="text-[10px] leading-4 text-[var(--text-soft)]">Pengiriman dihitung berdasarkan alamat tujuan dan produk dari setiap toko.</p>
        </section>
      </GlassCard>
    </aside>
  );
}
