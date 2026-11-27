//===================================================
// apps/web/components/sidebar/SidebarUnitSection.tsx
//===================================================

"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import SidebarUnitItem from "./SidebarUnitItem";

import type { SidebarUnit } from "./types";

interface SidebarUnitSectionProps {
  units: SidebarUnit[];
  activeUnit: SidebarUnit | null;
  isAdminMode: boolean;
  isOpen: boolean;
  onNavigate: (href: string) => void;
}

export default function SidebarUnitSection({
  units,
  activeUnit,
  isAdminMode,
  isOpen,
  onNavigate,
}: SidebarUnitSectionProps) {
  const [search, setSearch] = useState("");

  const visibleUnits = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return units;
    return units.filter((unit) => String(unit.nama_unit ?? "").toLowerCase().includes(query));
  }, [search, units]);

  if (isAdminMode || units.length === 0) return null;

  return (
    <div className="space-y-1">
      {isOpen && units.length > 10 && (
        <label className="mb-2 flex h-9 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 text-[var(--text-soft)] focus-within:border-[var(--primary)]/40">
          <Search size={14} className="shrink-0" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari unit usaha..."
            aria-label="Cari unit usaha"
            className="min-w-0 flex-1 bg-transparent text-xs text-[var(--fg)] outline-none placeholder:text-[var(--text-soft)]"
          />
        </label>
      )}

      {visibleUnits.length ? visibleUnits.map((unit) => (
        <SidebarUnitItem
          key={unit.id}
          unit={unit}
          activeUnit={activeUnit}
          isOpen={isOpen}
          onNavigate={onNavigate}
        />
      )) : (
        <p className="px-3 py-2 text-xs text-[var(--text-soft)]">Unit tidak ditemukan.</p>
      )}
    </div>
  );
}
