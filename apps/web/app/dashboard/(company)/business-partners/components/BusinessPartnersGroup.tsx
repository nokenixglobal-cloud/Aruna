//=======================================================================================
//apps\web\app\dashboard\(company)\business-partners\components\BusinessPartnersGroup.tsx
//=======================================================================================

"use client";

import {
  Users,
  Truck,
  FileText,
  FileSignature,
} from "lucide-react";

import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import BusinessPartnersRow from "./BusinessPartnersRow";

import type {
  BusinessPartnersCategory,
  BusinessPartnersMenuItem,
} from "../page";

interface Props {
  title: string;
  description: string;
  items: BusinessPartnersMenuItem[];
}

const categoryIcon = {
  customers: Users,
  procurement: Truck,
  contracts: FileSignature,
} satisfies Record<
  BusinessPartnersCategory,
  typeof Users
>;

function getCategory(
  items: BusinessPartnersMenuItem[],
): BusinessPartnersCategory {
  return items[0]?.category ?? "customers";
}

export default function BusinessPartnersGroup({
  title,
  description,
  items,
}: Props) {
  const Icon = categoryIcon[getCategory(items)];

  return (
    <InteractiveCard
      className="
        overflow-hidden
        p-0
      "
    >
      <div
        className="
          flex
          items-center
          justify-between
          gap-4
          border-b
          border-[var(--border-soft)]
          px-5
          py-4
          sm:px-6
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--brand-primary)]
            "
          >
            <Icon size={17} />
          </div>

          <div className="min-w-0">
            <h3
              className="
                text-sm
                font-black
                text-[var(--fg)]
              "
            >
              {title}
            </h3>

            <p
              className="
                mt-0.5
                truncate
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              {description}
            </p>
          </div>
        </div>

        <span
          className="
            shrink-0
            rounded-full
            bg-[var(--surface-soft)]
            px-2.5
            py-1
            text-[10px]
            font-bold
            text-[var(--text-soft)]
          "
        >
          {items.length} Modul
        </span>
      </div>

      <div>
        {items.map((item, index) => (
          <BusinessPartnersRow
            key={item.href}
            item={item}
            index={index}
          />
        ))}
      </div>
    </InteractiveCard>
  );
}

