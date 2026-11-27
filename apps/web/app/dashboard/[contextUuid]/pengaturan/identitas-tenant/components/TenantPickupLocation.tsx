//==========================================================================================
// apps\web\app\dashboard\[contextUuid]\pengaturan\identitas-tenant\components\TenantPickupLocation.tsx
//==========================================================================================

"use client";
import { useMemo } from "react";
import { MapPinned, MapPin } from "lucide-react";
import SectionTitle from "@/components/ui/common/SectionTitle";
import TextInput from "@/components/ui/forms/TextInput";
import GoogleMapPicker from "@/components/ui/common/GoogleMapPicker";
import type { TenantIdentityFormValues } from "../types/tenantIdentity.types";
const DEFAULT_LAT = -2.5489;
const DEFAULT_LNG = 118.0149;
type Props = { value: TenantIdentityFormValues; onChange: <K extends keyof TenantIdentityFormValues>(key: K, value: TenantIdentityFormValues[K]) => void };

export default function TenantPickupLocation({ value, onChange }: Props) {
  const point = useMemo(() => ({
    lat: value.shipping_latitude == null || value.shipping_latitude === "" ? DEFAULT_LAT : Number(value.shipping_latitude),
    lng: value.shipping_longitude == null || value.shipping_longitude === "" ? DEFAULT_LNG : Number(value.shipping_longitude),
  }), [value.shipping_latitude, value.shipping_longitude]);
  return (
    <section className="space-y-5 rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-5 sm:p-7">
      <SectionTitle title="Alamat pickup kurir" description="Kode pos dan titik peta membantu kurir menemukan lokasi toko." />
      <TextInput label="Kode pos pickup" placeholder="Contoh: 98111" value={value.shipping_postal_code || ""} iconLeft={<MapPin size={17} />} onChange={(v: string) => onChange("shipping_postal_code", v)} />
      <GoogleMapPicker lat={point.lat} lng={point.lng} markerTitle="Titik pickup toko" ariaLabel="Pilih titik pickup toko pada Google Maps" onChange={(lat, lng) => { onChange("shipping_latitude", lat.toFixed(7)); onChange("shipping_longitude", lng.toFixed(7)); }} />
      <div className="flex items-start gap-2 rounded-xl bg-[var(--surface-soft)] px-3 py-2.5 text-xs leading-5 text-[var(--text-soft)]"><MapPinned size={15} className="mt-0.5 shrink-0 text-[var(--brand-primary)]" />Klik peta untuk memilih titik pickup. Koordinat saat ini: {value.shipping_latitude != null && value.shipping_longitude != null ? `${Number(value.shipping_latitude).toFixed(6)}, ${Number(value.shipping_longitude).toFixed(6)}` : "belum ditandai"}.</div>
    </section>
  );
}
