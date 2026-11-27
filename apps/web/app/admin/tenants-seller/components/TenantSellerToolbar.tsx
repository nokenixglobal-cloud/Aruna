//====================================================================
//apps\web\app\admin\tenants-seller\components\TenantSellerToolbar.tsx
//====================================================================
"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import type { BusinessFieldOption, SelectOption, TenantSellerFilter } from "../types/tenant-seller.types";

type Props = {
  filter: TenantSellerFilter;
  businessFields: BusinessFieldOption[];
  kabupatenOptions: SelectOption[];
  onChange: <K extends keyof TenantSellerFilter>(key: K, value: TenantSellerFilter[K]) => void;
};

export default function TenantSellerToolbar({ filter, businessFields, kabupatenOptions, onChange }: Props) {
  return (
    <GlassCard className="p-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-4 lg:items-end">
        <SearchInput label="Cari Tenant" placeholder="Cari nama, email, atau nomor HP..." value={filter.search} onChange={(value) => onChange("search", value)} />
        <SearchableSelect
          label="Bidang Usaha"
          placeholder="Semua Bidang Usaha"
          value={filter.bidangUsaha}
          options={[{ value: "all", label: "Semua Bidang Usaha" }, ...businessFields.map((field) => ({ value: field.kode, label: field.nama }))]}
          onChange={(value) => onChange("bidangUsaha", String(value))}
        />
        <SearchableSelect
          label="Status"
          placeholder="Semua Status"
          value={filter.status}
          options={[{ value: "all", label: "Semua Status" }, { value: "active", label: "Aktif" }, { value: "inactive", label: "Nonaktif" }]}
          onChange={(value) => onChange("status", String(value))}
        />
        <SearchableSelect
          label="Kota / Kabupaten"
          placeholder="Pilih kota / kabupaten"
          searchPlaceholder="Cari kota atau kabupaten..."
          emptyMessage="Kota / Kabupaten tidak ditemukan"
          value={filter.kabupatenId || "all"}
          options={[{ value: "all", label: "Tampilkan Semua" }, ...kabupatenOptions.map((option) => ({ value: option.id, label: option.name }))]}
          sortOptions={false}
          onChange={(value) => onChange("kabupatenId", value === "all" ? "" : String(value))}
        />
      </div>
    </GlassCard>
  );
}
