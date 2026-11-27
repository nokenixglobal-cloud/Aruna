//============================================================
//apps\web\shared\marketplace\checkout\components\CheckoutRecipientSection.tsx
//============================================================

import { MapPin, Phone, UserRound } from "lucide-react";
import Link from "next/link";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import type { CheckoutFormValues, SavedAddress } from "../types/checkout.types";

export default function CheckoutRecipientSection({ form, addresses, selectedAddressId, onAddressChange, onNotesChange }: {
  form: CheckoutFormValues;
  addresses: SavedAddress[];
  selectedAddressId: string;
  onAddressChange: (addressId: string) => void;
  onNotesChange: (notes: string) => void;
}) {
  const selectedAddress = addresses.find((address) => address.id === selectedAddressId);
  return <section className="space-y-4 rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-4 shadow-sm sm:p-5">
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-center gap-3"><span className="rounded-xl bg-[var(--primary)]/10 p-2.5 text-[var(--primary)]"><MapPin size={19} /></span><div><h2 className="text-lg font-bold text-[var(--fg)]">Informasi penerima</h2><p className="mt-0.5 text-xs text-[var(--text-soft)]">Alamat yang digunakan untuk pesanan ini.</p></div></div>
      <Link href="/profile/data-diri/alamat-pengiriman?mode=manage" className="shrink-0 rounded-xl border border-[var(--border-soft)] px-3 py-2 text-sm font-semibold text-[var(--primary)] transition hover:border-[var(--primary)] hover:bg-[var(--primary)]/5">Kelola alamat</Link>
    </div>
    <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {addresses.length > 1 ? <div className="min-w-0 flex-1"><SearchableSelect
          label="Pilih alamat pengiriman"
          placeholder="Pilih alamat"
          searchPlaceholder="Cari alamat atau kota..."
          emptyMessage="Alamat tidak ditemukan"
          icon={<MapPin size={15} />}
          value={selectedAddressId}
          options={addresses.map((address) => ({
            value: address.id,
            label: `${address.label || (address.is_primary ? "Alamat utama" : "Alamat tersimpan")}${address.city ? ` · ${address.city}` : ""}${address.postal_code ? ` · ${address.postal_code}` : ""}`,
          }))}
          onChange={onAddressChange}
        /></div> : <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-soft)]">{selectedAddress?.label || (selectedAddress?.is_primary ? "Alamat utama" : "Alamat pengiriman")}</p>}
        <span className="rounded-full bg-[var(--primary)]/10 px-2.5 py-1 text-[11px] font-semibold text-[var(--primary)]">Untuk pengiriman</span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--fg)]"><UserRound size={14} className="text-[var(--primary)]" />{form.name || "Nama penerima belum tersedia"}</span>
        {form.phone && <span className="inline-flex items-center gap-1.5 text-[var(--text-soft)]"><Phone size={13} />{form.phone}</span>}
      </div>
      <p className="mt-2 flex items-start gap-1.5 text-sm leading-6 text-[var(--fg)]"><MapPin size={14} className="mt-1 shrink-0 text-[var(--primary)]" />{form.address || "Alamat pengiriman belum tersedia"}</p>
    </div>
    <label className="block text-sm font-medium text-[var(--text-soft)]">Catatan untuk penjual <span className="font-normal">(opsional)</span><textarea rows={2} value={form.notes} onChange={(event) => onNotesChange(event.target.value)} placeholder="Contoh: titip di resepsionis" className="mt-2 w-full resize-y rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-3 text-[var(--fg)] placeholder:text-[var(--text-soft)]/70" /></label>
  </section>;
}
