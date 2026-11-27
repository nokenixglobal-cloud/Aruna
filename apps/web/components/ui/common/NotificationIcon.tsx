//===================================================
// apps/web/components/ui/common/NotificationIcon.tsx
//===================================================

"use client";

import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";

interface NotificationIconProps {
  count?: number;
  to?: string;
}

export default function NotificationIcon({
  count = 0,
  to = "/notifications",
}: NotificationIconProps) {
  const router = useRouter();

  const hasNotification = count > 0;

  return (
    <button
      type="button"
      onClick={() => router.push(to)}
      aria-label={
        hasNotification
          ? `Notifikasi, ${count} belum dibaca`
          : "Notifikasi"
      }
      title="Notifikasi"
      className="
        group
        relative
        flex
        h-10
        w-10
        items-center
        justify-center
        rounded-xl
        border
        border-transparent
        text-[var(--fg)]
        transition-all
        duration-200
        hover:border-[var(--border-soft)]
        hover:bg-[var(--brand-primary-soft)]
        hover:text-[var(--brand-primary)]
        active:scale-95
        focus:outline-none
        focus-visible:ring-2
        focus-visible:ring-[var(--brand-primary)]
        focus-visible:ring-offset-2
        focus-visible:ring-offset-[var(--bg)]
      "
    >
      {/* =================================================
          ICON
      ================================================= */}

      <Bell
        size={20}
        strokeWidth={1.8}
        className="
          relative
          z-10
          transition-transform
          duration-200
          group-hover:scale-105
        "
      />

      {/* =================================================
          NOTIFICATION BADGE
      ================================================= */}

      {hasNotification && (
        <span
          aria-hidden="true"
          className="
            absolute
            -right-0.5
            -top-0.5
            z-20
            flex
            h-4
            min-w-4
            items-center
            justify-center
            rounded-full
            border-2
            border-[var(--bg)]
            bg-[var(--danger)]
            px-1
            text-[9px]
            font-bold
            leading-none
            text-white
            shadow-sm
          "
        >
          {count > 99
            ? "99+"
            : count}
        </span>
      )}

      {/* =================================================
          ACTIVE GLOW
      ================================================= */}

      {hasNotification && (
        <span
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-0
            rounded-xl
            opacity-0
            ring-1
            ring-[var(--brand-primary)]
            transition-opacity
            duration-200
            group-hover:opacity-30
          "
        />
      )}
    </button>
  );
}