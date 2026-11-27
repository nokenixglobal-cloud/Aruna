// ============================================================
// apps/web/app/admin/master/identitas-system/components/SystemLocationCard.tsx
// ============================================================

"use client";

import { MapPin } from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";

import type { SystemCompany } from "../types/system-identity.types";

interface Props {
  data: SystemCompany;
}

export default function SystemLocationCard({
  data,
}: Props) {
  const items = [
    {
      label: "Provinsi",
      value: data.provinsi_name || "-",
    },
    {
      label: "Kabupaten / Kota",
      value: data.kabupaten_name || "-",
    },
    {
      label: "Kecamatan",
      value: data.kecamatan_name || "-",
    },
    {
      label: "Desa",
      value: data.desa_name || "-",
    },
  ];

  return (
    <GlassCard className="p-6">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex items-center gap-2">

        <MapPin
          size={18}
          className="text-[var(--primary)]"
        />

        <SectionTitle title="Lokasi System" />

      </div>

      {/* ======================================================
          LOCATION
      ====================================================== */}

      <div
        className="
          mt-5
          grid
          gap-4
          sm:grid-cols-2
          lg:grid-cols-4
        "
      >
        {items.map((item) => (
          <div
            key={item.label}
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >

            <p
              className="
                text-[10px]
                font-medium
                uppercase
                tracking-[0.1em]
                text-[var(--text-muted)]
              "
            >
              {item.label}
            </p>

            <p
              className="
                mt-1
                break-words
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              {item.value}
            </p>

          </div>
        ))}
      </div>

    </GlassCard>
  );
}