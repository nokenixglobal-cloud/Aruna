//============================================================
//apps\web\shared\marketplace\checkout\components\CheckoutShippingSection.tsx
//============================================================

import Image from "next/image";
import { CheckCircle2, Truck } from "lucide-react";
import Link from "next/link";
import type { CheckoutStore, StoreShipping } from "../types/checkout.types";
import { money } from "../utils/checkout.utils";

function CourierMark({ code, serviceCode, name }: { code?: string; serviceCode?: string; name?: string }) {
  const courier = String(code ?? "").toLowerCase();
  const service = String(serviceCode ?? "").toLowerCase();
  const image = courier === "jne" && service === "jtr"
    ? "/couriers/JNE · JNE Trucking.png"
    : courier === "jne"
      ? "/couriers/JNE.png"
      : courier === "jnt" || courier === "jntcargo"
        ? "/couriers/J&T.png"
        : null;

  return image ? (
    // These are local brand assets in public/couriers.
    <Image src={image} alt={`${name || code || "Kurir"} logo`} width={48} height={36} className="h-9 w-12 shrink-0 rounded-lg object-contain" />
  ) : (
    <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-soft)] text-[var(--text-soft)]" aria-hidden="true">
      <Truck size={17} />
    </span>
  );
}

export default function CheckoutShippingSection({ stores, shippingByStore, postalCode, onRateSelect }: {
  stores: CheckoutStore[];
  shippingByStore: Record<string, StoreShipping>;
  postalCode: string;
  onRateSelect: (cartId: string, rate: NonNullable<StoreShipping["selectedRate"]>) => void;
}) {
  return <section className="space-y-4 rounded-3xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/60 p-5 sm:p-6">
    <div className="flex items-start gap-3"><span className="rounded-xl bg-[var(--primary)]/10 p-2.5 text-[var(--primary)]"><Truck size={20} /></span><div><h2 className="font-bold text-[var(--fg)]">Pengiriman</h2><p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Tarif termurah dipilih otomatis jika tersedia. Ongkir produk rakitan dikonfirmasi penjual.</p></div></div>
    <div className="space-y-3">
      {stores.map((store) => {
        const shipping = shippingByStore[store.cart_id];
        const availableServices = shipping?.services.length
          ? shipping.services.filter((service) => service.available !== false)
          : (shipping?.rates ?? []).filter((service) => service.available !== false);
        const displayServices = shipping?.services.length ? shipping.services : shipping?.rates ?? [];
        const cheapestPrice = availableServices.reduce((min, option) => Math.min(min, Number(option.price ?? Infinity)), Infinity);
        const selectedService = shipping?.selectedRate;
        return <article key={store.cart_id} className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] p-4">
          <div className="flex items-center justify-between gap-3"><Link href={store.href} className="truncate text-sm font-bold text-[var(--fg)] hover:text-[var(--primary)]">{store.name}</Link><span className="shrink-0 text-xs text-[var(--text-soft)]">{store.items.length} produk</span></div>
          {!shipping || shipping.loading ? <p className="mt-3 animate-pulse text-sm text-[var(--text-soft)]">{shipping?.message || "Mencari tarif kurir..."}</p> : displayServices.length ? <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {displayServices.map((service, index) => {
              const active = shipping.selectedRate?.courier_code === service.courier_code && shipping.selectedRate?.courier_service_code === service.courier_service_code;
              const available = service.available !== false;
              const cheapest = available && Number(service.price ?? Infinity) === cheapestPrice;
              return <button key={`${service.courier_code}-${service.courier_service_code}-${index}`} type="button" disabled={!available} onClick={() => available && onRateSelect(store.cart_id, service)} aria-pressed={active} title={available ? undefined : "Layanan ini tidak tersedia untuk rute ini"} className={`flex min-h-20 items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${!available ? "cursor-not-allowed border-[var(--border-soft)] bg-[var(--surface-soft)] opacity-50 grayscale" : active ? "border-[var(--primary)] bg-[var(--primary)]/5 ring-1 ring-[var(--primary)]" : "border-[var(--border-soft)] hover:border-[var(--primary)]/50"}`}>
                <span className="flex min-w-0 items-center gap-3"><CourierMark code={service.courier_code} serviceCode={service.courier_service_code} name={service.courier_name} /><span className="min-w-0"><span className="flex items-center gap-2"><span className="truncate font-semibold text-[var(--fg)]">{service.courier_name || service.courier_code} · {service.courier_service_name || service.courier_service_code}</span>{cheapest && <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">Termurah</span>}</span><span className="mt-1 block truncate text-xs text-[var(--text-soft)]">{available ? service.duration || service.description || "Estimasi mengikuti informasi kurir" : service.unavailable_reason || "Tidak tersedia untuk rute ini"}</span></span></span><strong className={`whitespace-nowrap ${available ? "text-[var(--primary)]" : "text-[var(--text-soft)]"}`}>{available ? money(Number(service.price || 0)) : "—"}</strong>
              </button>;
            })}
          </div> : <p className="mt-3 rounded-xl border border-dashed border-[var(--border-soft)] p-3 text-sm text-[var(--text-soft)]">{shipping.message}{shipping.manualQuote && <span className="mt-1 block text-xs">Ongkir produk rakitan akan dikonfirmasi penjual.</span>}{!shipping.configured && postalCode.length === 5 && <span className="mt-1 block text-xs">Provider tarif belum dikonfigurasi di server.</span>}</p>}
          {selectedService && <p role="status" className="mt-3 flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-300"><CheckCircle2 size={15} />{shipping?.autoSelected ? "Tarif termurah dipilih otomatis." : "Layanan pengiriman dipilih."} <span className="text-[var(--text-soft)]">Ubah pilihan kapan saja.</span></p>}
        </article>;
      })}
    </div>
  </section>;
}
