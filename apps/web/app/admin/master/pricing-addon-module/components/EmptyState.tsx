//======================================================
// apps/web/app/admin/master/pricing-addon-module/components/EmptyState.tsx
//======================================================

"use client";

import {
  Puzzle,
} from "lucide-react";

import GlassCard
  from "@/components/ui/cards/GlassCard";

import CommonEmptyState
  from "@/components/ui/common/EmptyState";


export default function EmptyState() {

  return (

    <GlassCard
      className="
        px-10
        py-20
      "
    >

      <CommonEmptyState

        title="
          Belum Ada Pricing Add-on
        "

        description="
          Belum ada konfigurasi harga
          untuk Add-on Module. Tambahkan
          harga tahunan dan bulanan untuk
          menu level 4 yang tersedia.
        "

        icon={

          <div
            className="
              flex
              h-20
              w-20
              items-center
              justify-center
              rounded-full
              bg-violet-100
              dark:bg-violet-900/30
            "
          >

            <Puzzle
              className="
                h-10
                w-10
                text-violet-600
              "
              aria-hidden="true"
            />

          </div>

        }

        variant="default"

      />

    </GlassCard>

  );

}