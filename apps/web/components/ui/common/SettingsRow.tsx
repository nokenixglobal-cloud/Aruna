//=============================================
//apps\web\components\ui\common\SettingsRow.tsx
//=============================================
"use client";

import Link from "next/link";

import {
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

import clsx from "clsx";

export interface SettingsMenuItem {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  featured?: boolean;
  lastUpdate?: string;
}

interface Props {
  item: SettingsMenuItem;
  index: number;
}

export default function SettingsRow({
  item,
  index,
}: Props) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className="
        group
        block
        border-b
        border-[var(--border-soft)]
        last:border-b-0
      "
    >
      <div
        className="
          flex
          w-full
          items-center
          gap-4
          px-5
          py-4
          transition-colors
          hover:bg-[var(--brand-primary-soft)]/30
          sm:px-6
        "
      >
        {/* =================================================
            NUMBER
        ================================================= */}

        <div
          className="
            hidden
            w-7
            shrink-0
            font-mono
            text-[10px]
            font-bold
            text-[var(--text-soft)]
            sm:block
          "
        >
          {String(index + 1).padStart(
            2,
            "0",
          )}
        </div>

        {/* =================================================
            ICON
        ================================================= */}

        <div
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-[var(--brand-primary-soft)]
            text-[var(--brand-primary)]
            transition-transform
            duration-200
            group-hover:scale-105
          "
        >
          <Icon size={18} />
        </div>

        {/* =================================================
            CONTENT
        ================================================= */}

        <div
          className="
            min-w-0
            flex-1
          "
        >
          <div
            className="
              flex
              flex-wrap
              items-center
              gap-2
            "
          >
            <span
              className="
                text-sm
                font-bold
                text-[var(--fg)]
              "
            >
              {item.title}
            </span>

            {item.featured && (
              <span
                className="
                  rounded-full
                  bg-[var(--brand-primary-soft)]
                  px-2
                  py-0.5
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-wide
                  text-[var(--brand-primary)]
                "
              >
                Quick Access
              </span>
            )}
          </div>

          <p
            className="
              mt-1
              truncate
              text-xs
              text-[var(--text-soft)]
            "
          >
            {item.description}
          </p>

          {item.lastUpdate && (
            <p className="mt-1.5 truncate text-[10px] text-[var(--text-soft)]">
              {item.lastUpdate}
            </p>
          )}
        </div>

        {/* =================================================
            ACTION
        ================================================= */}

        <div
          className={clsx(
            "flex",
            "h-9",
            "w-9",
            "shrink-0",
            "items-center",
            "justify-center",
            "rounded-xl",
            "text-[var(--text-soft)]",
            "transition-all",
            "duration-200",
            "group-hover:bg-[var(--brand-primary)]",
            "group-hover:text-white",
          )}
        >
          <ArrowRight
            size={16}
            className="
              transition-transform
              duration-200
              group-hover:translate-x-0.5
            "
          />
        </div>
      </div>
    </Link>
  );
}
