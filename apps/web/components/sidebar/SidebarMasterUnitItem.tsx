//=========================================================
// apps/web/components/sidebar/SidebarMasterUnitItem.tsx
//=========================================================

"use client";

import type { LucideIcon } from "lucide-react";

interface SidebarMasterUnitItemProps {
  label: string;
  kode: string;
  Icon?: LucideIcon;
  onNavigate: (href: string) => void;
}

export default function SidebarMasterUnitItem({
  label,
  kode,
  Icon,
  onNavigate,
}: SidebarMasterUnitItemProps) {
  return (
    <button
      type="button"
      onClick={() =>
        onNavigate(`/dashboard/master/${kode}`)
      }
      className="
        group
        relative
        flex
        w-full
        items-center
        gap-3
        overflow-hidden
        rounded-xl
        border
        border-transparent
        px-3
        py-2.5
        text-left
        text-[var(--fg)]
        transition-all
        duration-200
        hover:border-[var(--border-soft)]
        hover:bg-[var(--surface-soft)]
        active:scale-[0.99]
        focus:outline-none
        focus-visible:ring-2
        focus-visible:ring-[var(--primary)]
        focus-visible:ring-offset-1
        focus-visible:ring-offset-[var(--card)]
      "
    >
      {/* Theme indicator */}
      <span
        className="
          pointer-events-none
          absolute
          inset-y-0
          left-0
          w-0.5
          rounded-full
          opacity-0
          transition-opacity
          duration-200
          group-hover:opacity-100
        "
        style={{
          background: "var(--primary)",
        }}
      />

      {/* ICON */}
      {Icon && (
        <span
          className="
            flex
            h-8
            w-8
            shrink-0
            items-center
            justify-center
            rounded-lg
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            text-[var(--primary)]
            transition-all
            duration-200
            group-hover:border-[var(--primary)]/20
            group-hover:bg-[var(--brand-primary-soft)]
            group-hover:shadow-sm
          "
        >
          <Icon
            size={17}
            strokeWidth={1.9}
            className="
              transition-transform
              duration-200
              group-hover:scale-110
            "
          />
        </span>
      )}

      {/* LABEL */}
      <span
        className="
          min-w-0
          flex-1
          truncate
          text-xs
          font-medium
          text-[var(--fg)]
          transition-colors
          duration-200
          group-hover:text-[var(--primary)]
        "
      >
        {label}
      </span>

      {/* Active / hover dot */}
      <span
        className="
          h-1.5
          w-1.5
          shrink-0
          rounded-full
          opacity-0
          transition-opacity
          duration-200
          group-hover:opacity-100
        "
        style={{
          background: "var(--accent)",
          boxShadow: "0 0 8px var(--primary)",
        }}
      />
    </button>
  );
}