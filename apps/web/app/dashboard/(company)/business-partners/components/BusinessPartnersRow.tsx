//=======================================================================================
// apps\web\app\dashboard\(company)\business-partners\components\BusinessPartnersRow.tsx
//=======================================================================================

"use client";

import Link from "next/link";
import IconAction from "@/components/ui/buttons/IconAction";

import type {
  BusinessPartnersMenuItem,
} from "../page";

interface Props {
  item: BusinessPartnersMenuItem;
  index: number;
}

export default function BusinessPartnersRow({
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
          {String(index + 1).padStart(2, "0")}
        </div>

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

          <p
            className="
              mt-1.5
              truncate
              text-[10px]
              text-[var(--text-soft)]
            "
          >
            {item.lastUpdate}
          </p>
        </div>

        <IconAction
          variant="next"
          style="ghost"
          size="sm"
          title="Buka"
          className="
            rounded-xl
            text-[var(--text-soft)]
            group-hover:bg-[var(--brand-primary)]
            group-hover:text-white

            [&>span]:transition-transform
            [&>span]:duration-200
            group-hover:[&>span]:translate-x-0.5
          "
        />
      </div>
    </Link>
  );
}

