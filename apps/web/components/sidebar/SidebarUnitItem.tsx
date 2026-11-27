//=================================================
// apps/web/components/sidebar/SidebarUnitItem.tsx
//=================================================

"use client";

import { getIcon } from "@/constants/icons";
import type { SidebarUnit } from "./types";

interface SidebarUnitItemProps {
  unit: SidebarUnit;
  activeUnit: SidebarUnit | null;
  onNavigate: (href: string) => void;
  isOpen?: boolean;
}

export default function SidebarUnitItem({
  unit,
  activeUnit,
  onNavigate,
  isOpen = true,
}: SidebarUnitItemProps) {
  const isActive = activeUnit?.id === unit.id;
  const rawBusinessField = (unit as any)?.bidang_usaha;
  const businessField = Array.isArray(rawBusinessField) ? rawBusinessField[0] : rawBusinessField;
  const Icon = businessField?.icon ? getIcon(String(businessField.icon).trim()) : undefined;

  return (
    <button
      type="button"
      onClick={() => onNavigate(`/dashboard/${unit.id}`)}
      aria-current={isActive ? "page" : undefined}
      aria-label={`Buka dashboard ${unit.nama_unit}`}
      title={!isOpen ? unit.nama_unit : undefined}
      className={`group relative flex min-h-10 w-full items-center overflow-hidden rounded-xl border text-left transition-all duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--card)] ${isOpen ? "gap-3 px-3" : "justify-center px-2"} ${isActive ? "border-[var(--primary)]/20 bg-[var(--brand-primary-soft)] text-[var(--primary)] shadow-sm" : "border-transparent text-[var(--fg)] hover:border-[var(--border-soft)] hover:bg-[var(--surface-soft)]"}`}
    >
      <span className={`pointer-events-none absolute left-0 top-1/2 w-0.5 -translate-y-1/2 rounded-full bg-[var(--primary)] transition-all duration-200 ${isActive ? "h-6 opacity-100 shadow-[0_0_8px_var(--primary)]" : "h-0 opacity-0 group-hover:h-5 group-hover:opacity-100"}`} />

      <span className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all duration-200 ${isActive ? "border-[var(--primary)]/20 bg-[var(--primary)]/10 text-[var(--primary)]" : "border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--primary)] group-hover:border-[var(--primary)]/25 group-hover:bg-[var(--brand-primary-soft)]"} ${!isOpen ? "h-9 w-9" : ""}`}>
        {Icon ? <Icon size={19} strokeWidth={2} /> : <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />}
      </span>

      {isOpen && <span className={`min-w-0 flex-1 truncate text-sm leading-5 ${isActive ? "font-semibold text-[var(--primary)]" : "font-medium text-[var(--fg)] group-hover:text-[var(--primary)]"}`}>
        {unit.nama_unit}
      </span>}

      {isOpen && <span className={`h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)] transition-opacity ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`} />}
    </button>
  );
}
