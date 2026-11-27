"use client";

import { useEffect, useState } from "react";
import { Globe2, MapPinned } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import { getDashboardKabupaten, getDashboardProvinces } from "../services/admin-dashboard.service";
import type { DashboardFilters, DashboardRegionOption, DashboardScopeContext } from "../types/admin-dashboard.types";

interface Props {
  context: DashboardScopeContext;
  filters: DashboardFilters;
  onFiltersChange: (filters: DashboardFilters) => void;
}

export default function DashboardScopePanel({ context, filters, onFiltersChange }: Props) {
  const [provinces, setProvinces] = useState<DashboardRegionOption[]>([]);
  const [kabupatens, setKabupatens] = useState<DashboardRegionOption[]>([]);
  const [optionsError, setOptionsError] = useState("");

  useEffect(() => {
    if (!context.can_filter_region) return;
    let active = true;
    getDashboardProvinces()
      .then((items) => { if (active) setProvinces(items); })
      .catch((error) => { if (active) setOptionsError(error instanceof Error ? error.message : "Pilihan wilayah gagal dimuat."); });
    return () => { active = false; };
  }, [context.can_filter_region]);

  useEffect(() => {
    if (!context.can_filter_region || !filters.provinsiId) {
      setKabupatens([]);
      return;
    }
    let active = true;
    getDashboardKabupaten(filters.provinsiId)
      .then((items) => { if (active) setKabupatens(items); })
      .catch((error) => { if (active) setOptionsError(error instanceof Error ? error.message : "Pilihan kabupaten/kota gagal dimuat."); });
    return () => { active = false; };
  }, [context.can_filter_region, filters.provinsiId]);

  const scopeLabel = context.scope_level === "KABUPATEN"
    ? `${context.kabupaten_name || "Kabupaten/Kota"}, ${context.provinsi_name || "Provinsi"}`
    : context.scope_level === "PROVINCE"
      ? context.provinsi_name || "Wilayah Provinsi"
      : "Seluruh wilayah";

  return (
    <GlassCard className="!rounded-3xl !p-4 sm:!p-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(220px,0.8fr)_minmax(0,1.5fr)] lg:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
            {context.can_filter_region ? <Globe2 size={20} /> : <MapPinned size={20} />}
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-soft)]">Cakupan dashboard</p>
            <p className="truncate text-sm font-bold text-[var(--fg)]">{context.can_filter_region ? "Super Admin · Filter wilayah" : scopeLabel}</p>
            {!context.can_filter_region && <p className="mt-0.5 truncate text-xs text-[var(--text-soft)]">Data otomatis mengikuti penugasan admin.</p>}
          </div>
        </div>

        {context.can_filter_region ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <SearchableSelect
              label="Provinsi"
              ariaLabel="Filter dashboard berdasarkan provinsi"
              placeholder="Semua Provinsi"
              searchPlaceholder="Cari provinsi..."
              emptyMessage="Provinsi tidak ditemukan"
              value={filters.provinsiId || "all"}
              options={[{ value: "all", label: "Semua Provinsi" }, ...provinces.map((item) => ({ value: item.id, label: item.name }))]}
              sortOptions={false}
              onChange={(value) => onFiltersChange({ provinsiId: value === "all" ? "" : String(value), kabupatenId: "" })}
            />
            <SearchableSelect
              label="Kabupaten / Kota"
              ariaLabel="Filter dashboard berdasarkan kabupaten atau kota"
              placeholder={filters.provinsiId ? "Semua Kabupaten/Kota" : "Pilih provinsi dahulu"}
              searchPlaceholder="Cari kabupaten/kota..."
              emptyMessage="Kabupaten/kota tidak ditemukan"
              value={filters.kabupatenId || "all"}
              options={[{ value: "all", label: "Semua Kabupaten/Kota" }, ...kabupatens.map((item) => ({ value: item.id, label: item.name }))]}
              sortOptions={false}
              disabled={!filters.provinsiId}
              onChange={(value) => onFiltersChange({ ...filters, kabupatenId: value === "all" ? "" : String(value) })}
            />
          </div>
        ) : (
          <div className="flex min-h-12 items-center rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/55 px-4 py-2.5">
            <p className="truncate text-sm font-semibold text-[var(--fg)]">{scopeLabel}</p>
          </div>
        )}
      </div>
      {optionsError && <p className="mt-2 text-xs text-rose-500">{optionsError}</p>}
    </GlassCard>
  );
}
