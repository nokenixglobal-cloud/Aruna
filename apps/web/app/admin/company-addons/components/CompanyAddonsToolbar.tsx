"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import type { CompanyAddonFilter } from "../types/company-addon.types";

export default function CompanyAddonsToolbar({ filter, onChange }: {
  filter: CompanyAddonFilter;
  onChange: <K extends keyof CompanyAddonFilter>(key: K, value: CompanyAddonFilter[K]) => void;
}) {
  return <GlassCard className="p-5">
    <div className="grid gap-5 sm:grid-cols-2 sm:items-end">
      <SearchInput label="Cari Add-on / Company" placeholder="Nama Add-on, kode, atau nama Company..." value={filter.search} onChange={(value) => onChange("search", value)} />
      <SearchableSelect label="Status pemasangan" value={filter.status} options={[
        { value: "all", label: "Semua Status" },
        { value: "active", label: "Aktif" },
        { value: "inactive", label: "Nonaktif" },
      ]} onChange={(value) => onChange("status", String(value) as CompanyAddonFilter["status"])} />
    </div>
  </GlassCard>;
}
