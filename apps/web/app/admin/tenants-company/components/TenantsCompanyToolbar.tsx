//========================================================================
// apps/web/app/admin/tenants-company/components/TenantsCompanyToolbar.tsx
//========================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

interface Props {
  search: string;
  status: string;
  kabupatenId: string;
  kabupatenOptions: Array<{ id: string; name: string }>;
  onSearchChange: (
    value: string
  ) => void;
  onStatusChange: (
    value: string
  ) => void;
  onKabupatenChange: (value: string) => void;
}

export default function TenantsCompanyToolbar({
  search,
  status,
  kabupatenId,
  kabupatenOptions,
  onSearchChange,
  onStatusChange,
  onKabupatenChange,
}: Props) {
  return (
    <GlassCard className="p-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:items-end">
        <SearchInput
          label="Cari Company"
          placeholder="Nama, email, wilayah, atau alamat..."
          value={search}
          onChange={onSearchChange}
        />
        <SearchableSelect
          label="Status"
          value={status}
          placeholder="Semua Status"
          onChange={(value) => onStatusChange(String(value))}
          options={[
            { value: "all", label: "Semua Status" },
            { value: "active", label: "Aktif" },
            { value: "pending", label: "Menunggu Approval" },
            { value: "inactive", label: "Tidak Aktif" },
          ]}
        />
        <div className="space-y-2">
          <SearchableSelect
            label="Kota / Kabupaten"
            ariaLabel="Filter kota atau kabupaten"
            placeholder="Pilih kota / kabupaten"
            searchPlaceholder="Cari kota atau kabupaten..."
            emptyMessage="Kota / Kabupaten tidak ditemukan"
            sortOptions={false}
            value={kabupatenId || "all"}
            options={[
              { value: "all", label: "Tampilkan Semua" },
              ...kabupatenOptions.map((item) => ({ value: item.id, label: item.name })),
            ]}
            onChange={(value) => onKabupatenChange(value === "all" ? "" : String(value))}
          />
        </div>
      </div>
    </GlassCard>
  );
}
