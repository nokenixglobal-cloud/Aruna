//==================================================================================
//apps\web\shared\base-features\rfq-center\rfq-create\components\RFQLocationCard.tsx
//==================================================================================

"use client";

import { LocateFixed, Mailbox, MapPin, MapPinHouse, MapPinned } from "lucide-react";
import MapPicker from "@/components/ui/common/MapPicker";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import type { RFQLocationDraft } from "../types/rfq.types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const DEFAULT_MAP_POINT = { lat: -6.2, lng: 106.8 };

interface Props {
  value: RFQLocationDraft;
  onChange: (patch: Partial<RFQLocationDraft>) => void;
}

export default function RFQLocationCard({ value, onChange }: Props) {
  const mapPoint = value.coordinates ?? DEFAULT_MAP_POINT;

  return (
    <GlassCard className="p-8">
      <FormSection
        title="Lokasi Pekerjaan / Pengiriman"
        subtitle="Alamat awal diambil dari identitas tenant/company dan bisa diedit sesuai lokasi pekerjaan atau pengiriman RFQ."
        subtitleClassName="!max-w-none w-full"
        icon={MapPin}
        iconVariant="primary"
        divider={false}
        variant="bold"
        className="!space-y-1"
      >
        <div className="space-y-4 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/45 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <SearchableSelect
              label="Provinsi"
              icon={<MapPin size={17} />}
              placeholder="Pilih provinsi"
              searchPlaceholder="Cari provinsi..."
              emptyMessage="Provinsi tidak ditemukan"
              fetchUrl={`${API}/wilayah/provinsi`}
              valueKey="id"
              labelKey="name"
              value={value.provinceId}
              onChange={(provinceId) => onChange({ provinceId, cityId: "", districtId: "", villageId: "" })}
              required
            />
            <SearchableSelect
              label="Kabupaten / Kota"
              icon={<MapPin size={17} />}
              placeholder="Pilih kabupaten/kota"
              searchPlaceholder="Cari kabupaten/kota..."
              emptyMessage="Kabupaten/kota tidak ditemukan"
              disabled={!value.provinceId}
              fetchUrl={value.provinceId ? `${API}/wilayah/kabupaten?provinsi_id=${encodeURIComponent(value.provinceId)}` : undefined}
              valueKey="id"
              labelKey="name"
              value={value.cityId}
              onChange={(cityId) => onChange({ cityId, districtId: "", villageId: "" })}
              required
            />
            <SearchableSelect
              label="Kecamatan"
              icon={<MapPin size={17} />}
              placeholder="Pilih kecamatan"
              searchPlaceholder="Cari kecamatan..."
              emptyMessage="Kecamatan tidak ditemukan"
              disabled={!value.cityId}
              fetchUrl={value.cityId ? `${API}/wilayah/kecamatan?kabupaten_id=${encodeURIComponent(value.cityId)}` : undefined}
              valueKey="id"
              labelKey="name"
              value={value.districtId}
              onChange={(districtId) => onChange({ districtId, villageId: "" })}
              required
            />
            <SearchableSelect
              label="Desa / Kelurahan"
              icon={<MapPin size={17} />}
              placeholder="Pilih desa/kelurahan"
              searchPlaceholder="Cari desa/kelurahan..."
              emptyMessage="Desa/kelurahan tidak ditemukan"
              disabled={!value.districtId}
              fetchUrl={value.districtId ? `${API}/wilayah/desa?kecamatan_id=${encodeURIComponent(value.districtId)}` : undefined}
              valueKey="id"
              labelKey="name"
              value={value.villageId}
              onChange={(villageId) => onChange({ villageId })}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
            <div className="sm:col-span-5">
              <TextInput
                label="Alamat Singkat"
                icon={<MapPinHouse size={17} />}
                placeholder="Nama jalan, nomor bangunan, atau patokan"
                value={value.addressLine}
                onChange={(addressLine) => onChange({ addressLine })}
                required
              />
            </div>
            <TextInput
              label="Kode Pos"
              icon={<Mailbox size={17} />}
              placeholder="99351"
              inputMode="numeric"
              maxLength={5}
              value={value.postalCode}
              onChange={(postalCode) => onChange({ postalCode: postalCode.replace(/\D/g, "").slice(0, 5) })}
              required
            />
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl border border-[var(--border-soft)]">
          <div className="flex items-start gap-3 border-b border-[var(--border-soft)] bg-[var(--surface-soft)]/70 px-4 py-3">
            <span className="mt-0.5 text-[var(--brand-primary)]"><MapPinned size={18} /></span>
            <div>
              <p className="text-sm font-semibold text-[var(--fg)]">Titik lokasi pada peta</p>
              <p className="mt-0.5 text-xs text-[var(--text-soft)]">Klik peta untuk menandai titik pekerjaan atau tujuan pengiriman.</p>
            </div>
          </div>
          <MapPicker
            lat={mapPoint.lat}
            lng={mapPoint.lng}
            onChange={(lat, lng) => onChange({ coordinates: { lat, lng } })}
          />
          <div className="flex items-center gap-2 border-t border-[var(--border-soft)] px-4 py-2 text-[11px] text-[var(--text-soft)]">
            <LocateFixed size={14} className="text-[var(--brand-primary)]" />
            {value.coordinates
              ? `${value.coordinates.lat.toFixed(6)}, ${value.coordinates.lng.toFixed(6)}`
              : "Titik peta belum dipilih (opsional)"}
          </div>
        </div>
      </FormSection>
    </GlassCard>
  );
}
