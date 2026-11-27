//=====================================================================
// apps/web/app/admin/unit-usaha/components/UnitUsahaToolbar.tsx
//=====================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import type { UnitUsahaSelectOption } from "../types/unit-usaha.types";

interface Props {
  search: string;
  bidangUsaha: string;
  status: "all" | "active" | "inactive";
  kabupatenId: string;
  bidangUsahaList: string[];
  kabupatenOptions: UnitUsahaSelectOption[];
  onSearchChange: (value: string) => void;
  onBidangUsahaChange: (value: string) => void;
  onStatusChange: (value: "all" | "active" | "inactive") => void;
  onKabupatenChange: (value: string) => void;
}

export default function UnitUsahaToolbar({
  search,
  bidangUsaha,
  status,
  kabupatenId,
  bidangUsahaList,
  kabupatenOptions,
  onSearchChange,
  onBidangUsahaChange,
  onStatusChange,
  onKabupatenChange,
}: Props) {
  return (
    <GlassCard className="p-5 lg:p-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 lg:items-end">
        <SearchInput
          label="Cari Unit Usaha"
          placeholder="Cari nama company, unit usaha, atau alamat..."
          value={search}
          onChange={onSearchChange}
        />
        <SearchableSelect
          label="Bidang Usaha"
          placeholder="Semua Bidang Usaha"
          value={bidangUsaha}
          onChange={(value) => onBidangUsahaChange(String(value))}
          options={[
            { value: "all", label: "Semua Bidang Usaha" },
            ...bidangUsahaList.map((item) => ({ value: item, label: item })),
          ]}
        />
        <SearchableSelect
          label="Status"
          placeholder="Semua Status"
          value={status}
          onChange={(value) => onStatusChange(String(value) as Props["status"])}
          options={[
            { value: "all", label: "Semua Status" },
            { value: "active", label: "Aktif" },
            { value: "inactive", label: "Nonaktif" },
          ]}
        />
        <SearchableSelect
          label="Kota / Kabupaten"
          placeholder="Pilih kota / kabupaten"
          searchPlaceholder="Cari kota atau kabupaten..."
          emptyMessage="Kota / Kabupaten tidak ditemukan"
          value={kabupatenId || "all"}
          options={[
            { value: "all", label: "Tampilkan Semua" },
            ...kabupatenOptions.map((item) => ({ value: item.id, label: item.name })),
          ]}
          sortOptions={false}
          onChange={(value) => onKabupatenChange(value === "all" ? "" : String(value))}
        />
      </div>
    </GlassCard>
  );
}
