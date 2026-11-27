//======================================================
// apps/web/components/ui/admin/AdminStatCard.tsx
//======================================================

"use client";

import { ADMIN_COLORS } from "./constants";

import type {
  AdminStatCardProps,
} from "./types";

export default function AdminStatCard({
  label,
  value,
  icon: Icon,
  color = "blue",
}: AdminStatCardProps) {

  const style =
    ADMIN_COLORS[color];

  return (
    <div
      className="
        flex
        h-11
        min-w-[110px]
        items-center
        gap-2
        rounded-xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        px-3
        shadow-sm
        transition-all
        duration-200
        hover:border-[var(--brand-primary)]
        hover:shadow-md
      "
    >

      {/* =================================================
          ICON
      ================================================= */}

      <div
        className={`
          flex
          h-8
          w-8
          shrink-0
          items-center
          justify-center
          rounded-lg
          ${style.bg}
        `}
      >
        <Icon
          size={16}
          className={style.icon}
        />
      </div>


      {/* =================================================
          CONTENT
      ================================================= */}

      <div
        className="
          min-w-0
          leading-tight
        "
      >

        <div
          className="
            text-sm
            font-bold
            text-[var(--fg)]
          "
        >
          {value}
        </div>

        <div
          className="
            whitespace-nowrap
            text-[10px]
            text-[var(--text-soft)]
          "
        >
          {label}
        </div>

      </div>

    </div>
  );
}