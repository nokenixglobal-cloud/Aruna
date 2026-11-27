//======================================================
// apps/web/components/sidebar/SidebarSection.tsx
//======================================================

"use client";

import SidebarItem from "./SidebarItem";

import type {
  SidebarMenuItem,
  SidebarUnit,
} from "./types";

interface SidebarSectionProps {
  title?: string;
  menus: SidebarMenuItem[];
  activeUnit: SidebarUnit | null;
  onNavigate: (href: string) => void;
  bordered?: boolean;
}

export default function SidebarSection({
  title,
  menus,
  activeUnit,
  onNavigate,
  bordered = false,
}: SidebarSectionProps) {
  if (!menus.length) {
    return null;
  }

  return (
    <section
      className={`
        ${bordered ? "mt-5 border-t border-[var(--border-soft)] pt-5" : "mt-5"}
      `}
    >
      {title && (
        <div className="mb-2.5 flex items-center gap-2 px-3">
          <span
            className="
              h-1.5
              w-1.5
              rounded-full
            "
            style={{
              background: "var(--primary)",
              boxShadow: "0 0 7px var(--primary)",
            }}
          />

          <span
            className="
              text-[10px]
              font-bold
              uppercase
              tracking-[0.16em]
              text-[var(--text-soft)]
            "
          >
            {title}
          </span>

          <span className="h-px flex-1 bg-[var(--border-soft)]" />
        </div>
      )}

      <div className="space-y-1">
        {menus.map((menu) => (
          <SidebarItem
            key={menu.id}
            menu={menu}
            activeUnit={activeUnit}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </section>
  );
}